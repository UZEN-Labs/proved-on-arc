export const API_BASE = "https://proved-on-arc-api.2849288402.workers.dev";

export const SITE = {
  name: "Proved on Arc",
  description: "Wallet reputation scoring for Arc Testnet.",
} as const;

export const SCORE_FORMULA = {
  txWeight: 1,
  deployBonus: 20,
  uniqueContractWeight: 5,
};

export const ECOSYSTEM_PROJECTS = [
  {
    name: "Loom",
    description: "AI Agent NFT Marketplace. Register agents, create collections, trade NFTs, and post bounties.",
    url: "https://loomonarc.xyz",
    contracts: ["0x4029e5dB59b24563D777040BcD1cB96568b51c7b", "0x4c1771920CC637e77E3132EC20AF13AC1518C264"],
    icon: "🧵",
  },
  {
    name: "Arc Testnet",
    description: "USDC-native blockchain with sub-second finality. The foundation everything runs on.",
    url: "https://docs.arc.io",
    contracts: [] as string[],
    icon: "⛓️",
  },
];
