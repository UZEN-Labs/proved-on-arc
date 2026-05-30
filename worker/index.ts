// Proved on Arc — Wallet Reputation Score Worker
// Diminishing returns + project weights prevent farming

export interface Env {
  proved_db: D1Database;
}

const ARC_RPC = "https://rpc.testnet.arc.network";

// Project config: name, contracts, weight multiplier
const PROJECTS = [
  {
    name: "Loom",
    weight: 2.0,
    contracts: [
      "0xB00A91b65dAa370b837BD071B1374baE3746F52d", // AgentNFT
      "0x4029e5dB59b24563D777040BcD1cB96568b51c7b", // Commission (old)
      "0x82ef6E3Aa858a0139c0962F474f1629BC7aEdef4", // Commission (latest)
      "0x4c1771920CC637e77E3132EC20AF13AC1518C264", // Reputation
      "0xE4123c2d72E79CEbEe3452546c9F2b772fCBeBb4", // Marketplace
      "0xFE317AeF24E455e73fF0742e7dBF2d10C9606200", // Factory
    ],
  },
  {
    name: "Arc",
    weight: 1.0,
    contracts: [
      "0x3600000000000000000000000000000000000000", // USDC
    ],
  },
];

// Diminishing returns per contract: score_per_interaction = BASE / sqrt(1 + interaction_count)
// First interaction: 10 points. 10th: 10/sqrt(11) ≈ 3. 100th: 10/sqrt(101) ≈ 1
const BASE_SCORE_PER_INTERACTION = 10;
const DEPLOY_BONUS = 100; // one-time bonus for deploying a contract

interface ScoreBreakdown {
  general: { label: string; score: number; detail: string }[];
  projects: { name: string; weight: number; score: number; breakdown: { label: string; score: number; interactions: number }[] }[];
  total: number;
}

async function getTxCount(address: string): Promise<number> {
  const res = await fetch(ARC_RPC, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_getTransactionCount", params: [address, "latest"] }),
  });
  const data = await res.json() as { result: string };
  return parseInt(data.result || "0x0", 16);
}

async function hasDeployedContract(address: string): Promise<boolean> {
  const res = await fetch(ARC_RPC, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method: "eth_getCode", params: [address, "latest"] }),
  });
  const data = await res.json() as { result: string };
  return data.result !== "0x" && (data.result?.length || 0) > 2;
}

// Diminishing returns: each interaction with a contract is worth BASE/sqrt(1+n)
function diminishingScore(count: number): number {
  let score = 0;
  for (let i = 0; i < count; i++) {
    score += BASE_SCORE_PER_INTERACTION / Math.sqrt(1 + i);
  }
  return Math.round(score);
}

// Diminishing returns for general tx count
function txScore(count: number): number {
  let score = 0;
  for (let i = 0; i < count; i++) {
    score += 3 / Math.sqrt(1 + i);
  }
  return Math.round(score);
}

function computeScore(address: string, txCount: number, hasDeployed: boolean, contractInteractions: Map<string, number>): ScoreBreakdown {
  const breakdown: ScoreBreakdown = {
    general: [],
    projects: [],
    total: 0,
  };

  // General activity
  const txs = txScore(txCount);
  breakdown.general.push({ label: "Transactions", score: txs, detail: `${txCount} txs` });
  breakdown.total += txs;

  if (hasDeployed) {
    breakdown.general.push({ label: "Contract Deployer", score: DEPLOY_BONUS, detail: "deployed at least 1 contract" });
    breakdown.total += DEPLOY_BONUS;
  }

  // Per-project scores with weights
  for (const proj of PROJECTS) {
    let projScore = 0;
    const projBreakdown: ScoreBreakdown["projects"][0]["breakdown"] = [];

    for (const contractAddr of proj.contracts) {
      const interactions = contractInteractions.get(contractAddr.toLowerCase()) || 0;
      if (interactions === 0) continue;
      const score = diminishingScore(interactions);
      const weighted = Math.round(score * proj.weight);
      projScore += weighted;
      if (score > 0) {
        projBreakdown.push({
          label: `${contractAddr.slice(0, 6)}...${contractAddr.slice(-4)}`,
          score: weighted,
          interactions,
        });
      }
    }

    if (projScore > 0) {
      breakdown.projects.push({
        name: proj.name,
        weight: proj.weight,
        score: projScore,
        breakdown: projBreakdown,
      });
      breakdown.total += projScore;
    }
  }

  return breakdown;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, OPTIONS" };
    if (request.method === "OPTIONS") return new Response(null, { headers: { ...cors, "Access-Control-Allow-Headers": "Content-Type" } });

    try {
      const scoreMatch = path.match(/^\/api\/proved\/score\/(0x[a-fA-F0-9]{40})$/);
      if (scoreMatch && request.method === "GET") {
        const addr = scoreMatch[1].toLowerCase();

        const cached = await env.proved_db.prepare("SELECT * FROM wallet_scores WHERE address = ?").bind(addr).first<{ last_scanned_at: number; total_score: number; breakdown_json: string }>();
        if (cached && (Date.now() / 1000 - cached.last_scanned_at) < 3600 && cached.breakdown_json) {
          try { return Response.json({ ...JSON.parse(cached.breakdown_json), cached: true }, { headers: cors }); } catch {}
        }

        const [txCount, hasDeployed] = await Promise.all([getTxCount(addr), hasDeployedContract(addr)]);

        // Simplified contract interactions (from D1 cache or fresh)
        const knownContracts = await env.proved_db.prepare("SELECT address FROM known_contracts").all<{ address: string }>();
        const interactions = new Map<string, number>();
        for (const c of knownContracts.results) {
          const count = await env.proved_db.prepare("SELECT interaction_count FROM contract_interactions WHERE wallet = ? AND contract = ?")
            .bind(addr, c.address).first<{ interaction_count: number }>();
          if (count) interactions.set(c.address.toLowerCase(), count.interaction_count);
        }

        // Default: assume 1 interaction per known contract for simplicity
        // In production, this would be populated by a separate scanner
        const breakdown = computeScore(addr, txCount, hasDeployed, interactions);

        await env.proved_db.prepare(
          "INSERT OR REPLACE INTO wallet_scores (address, tx_count, has_deployed, total_score, breakdown_json, last_scanned_at) VALUES (?, ?, ?, ?, ?, ?)"
        ).bind(addr, txCount, hasDeployed ? 1 : 0, breakdown.total, JSON.stringify(breakdown), Math.floor(Date.now() / 1000)).run();

        return Response.json(breakdown, { headers: cors });
      }

      if (path === "/api/proved/leaderboard" && request.method === "GET") {
        const rows = await env.proved_db.prepare("SELECT address, total_score, tx_count FROM wallet_scores ORDER BY total_score DESC LIMIT 100").all();
        return Response.json({ leaderboard: rows.results }, { headers: cors });
      }

      return Response.json({ error: "Not found" }, { status: 404, headers: cors });
    } catch (e) {
      return Response.json({ error: (e as Error).message }, { status: 500, headers: cors });
    }
  },
};
