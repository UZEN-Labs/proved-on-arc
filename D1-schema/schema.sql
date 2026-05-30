-- Proved on Arc — D1 Schema

CREATE TABLE IF NOT EXISTS wallet_scores (
  address TEXT PRIMARY KEY,
  tx_count INTEGER NOT NULL DEFAULT 0,
  has_deployed INTEGER NOT NULL DEFAULT 0,
  unique_contracts INTEGER NOT NULL DEFAULT 0,
  total_score INTEGER NOT NULL DEFAULT 0,
  last_scanned_at INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS known_contracts (
  address TEXT PRIMARY KEY,
  project_name TEXT NOT NULL DEFAULT '',
  first_seen_at INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS ecosystem_projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  description TEXT DEFAULT '',
  url TEXT DEFAULT '',
  icon_url TEXT DEFAULT '',
  contracts TEXT DEFAULT '', -- comma-separated contract addresses
  participant_count INTEGER NOT NULL DEFAULT 0,
  weight REAL NOT NULL DEFAULT 1.0,
  added_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS scan_state (
  id INTEGER PRIMARY KEY DEFAULT 1,
  last_block INTEGER NOT NULL DEFAULT 0,
  total_wallets_scored INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL DEFAULT (unixepoch())
);

CREATE TABLE IF NOT EXISTS contract_interactions (
  wallet TEXT NOT NULL,
  contract TEXT NOT NULL,
  interaction_count INTEGER NOT NULL DEFAULT 1,
  last_seen_at INTEGER NOT NULL DEFAULT (unixepoch()),
  PRIMARY KEY (wallet, contract)
);

ALTER TABLE wallet_scores ADD COLUMN breakdown_json TEXT DEFAULT '';

CREATE INDEX IF NOT EXISTS idx_wallet_scores_total ON wallet_scores(total_score DESC);
CREATE INDEX IF NOT EXISTS idx_known_contracts_project ON known_contracts(project_name);
CREATE INDEX IF NOT EXISTS idx_contract_interactions_wallet ON contract_interactions(wallet);
CREATE INDEX IF NOT EXISTS idx_contract_interactions_contract ON contract_interactions(contract);
