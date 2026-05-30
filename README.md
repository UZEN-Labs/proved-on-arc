# Proved on Arc

Wallet reputation scoring for Arc Testnet. Read-only, zero contracts, pure RPC data.

## Concept

Every wallet on Arc gets a score based on its on-chain activity. No value judgment — just a transparent activity index.

## Score Formula

| Dimension | Points |
|-----------|--------|
| Transaction count | +1 per tx |
| Deployed a contract | +20 (one-time) |
| Unique contracts interacted with | +5 per contract |

`Total Score = txCount × 1 + hasDeployed × 20 + uniqueContracts × 5`

## Tech Stack

| Layer | Technology |
|-------|------------|
| Data source | Arc RPC (eth_getTransactionCount, eth_getCode) |
| Compute | Cloudflare Worker (scheduled) |
| Storage | Cloudflare D1 |
| Frontend | Next.js static export → Cloudflare Pages |

## Project Structure

```
proved-on-arc/
├── worker/          # Cron Worker: scans wallets, computes scores
├── site/            # Next.js frontend: score lookup + leaderboard
├── D1-schema/       # D1 table definitions
└── README.md
```

## API

| Endpoint | Description |
|----------|-------------|
| `GET /api/score/:address` | Get score for a wallet |
| `GET /api/leaderboard` | Top 100 wallets by score |
| `GET /api/stats` | Global stats (total wallets scored, highest score) |

## Ecosystem Page

Static list of community projects on Arc. Each project entry:
- Name + description + link
- Contract addresses (scored for interaction)
- Later: dynamic weight based on participants

## Anti-Gaming

- Transaction spam costs gas (USDC)
- Contract deployment costs gas + complexity
- Unique contract diversity resists farming

## Roadmap

- [x] Design & documentation
- [ ] Worker: scan → score → D1
- [ ] D1 schema
- [ ] Frontend: score lookup
- [ ] Frontend: leaderboard
- [ ] Frontend: ecosystem page
- [ ] Deploy to Cloudflare
- [ ] Dynamic project weights (v2)
