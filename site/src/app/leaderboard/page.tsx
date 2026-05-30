"use client";

import { useState, useEffect, useCallback } from "react";
import Nav from "@/components/Nav";
import { API_BASE } from "@/lib/config";

interface RankEntry {
  address: string;
  totalScore: number;
  txCount: number;
  uniqueContracts: number;
}

export default function Leaderboard() {
  const [data, setData] = useState<RankEntry[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/api/proved/leaderboard`).then(r => r.json());
      setData(res.leaderboard || []);
    } catch {}
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Nav />
      <main className="flex-1 max-w-[900px] mx-auto px-6 pt-20 pb-24">
        <div className="text-center mb-10">
          <h1 className="text-4xl md:text-5xl font-bold tracking-[-0.02em] text-on-surface mb-3">Leaderboard</h1>
          <p className="text-on-surface-variant">Top 100 wallets ranked by onchain activity score.</p>
        </div>

        {loading ? (
          <div className="space-y-3">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-16 bg-surface border border-outline-variant rounded-xl animate-pulse" />
            ))}
          </div>
        ) : data.length === 0 ? (
          <div className="text-center py-20 text-muted">
            <p className="text-lg mb-2">No wallets scored yet</p>
            <p className="text-sm">The scanner is building the index. Check back soon.</p>
          </div>
        ) : (
          <div className="space-y-2">
            {data.map((r, i) => (
              <div
                key={r.address}
                className="bg-surface border border-outline-variant rounded-xl p-4 flex items-center gap-4 hover:border-primary/20 transition-colors"
              >
                <div className="w-10 text-center shrink-0">
                  <span className={`font-mono text-lg font-bold ${i < 3 ? "text-secondary" : "text-muted"}`}>
                    {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <a
                    href={`/?addr=${r.address}`}
                    className="font-mono text-sm text-on-surface hover:text-primary transition-colors no-underline truncate block"
                  >
                    {r.address.slice(0, 10)}...{r.address.slice(-6)}
                  </a>
                  <div className="flex items-center gap-4 mt-1">
                    <span className="text-xs text-muted">{r.txCount.toLocaleString()} tx</span>
                    <span className="text-xs text-muted">{r.uniqueContracts} contracts</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <span className="font-mono text-xl font-bold text-primary">{r.totalScore.toLocaleString()}</span>
                  <div className="text-[10px] text-muted">pts</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
