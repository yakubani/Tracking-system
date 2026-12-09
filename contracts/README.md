# DonationTracker

A transparent donation-tracking smart contract. Every donation is recorded on-chain (donor, amount, time), and anyone can verify where the money came from and what has been withdrawn.

> **Testnet prototype. Not audited.** Built as a school project. Use it only on test networks (local Hardhat, Base Sepolia, Polygon Amoy) with a throwaway wallet. Never put real funds in it.

## TrustTrail project integration

This is a separate smart-contract prototype; the frontend continues to use mock data and is not connected to this contract. The contract allows anyone to create a campaign and lets its beneficiary withdraw without milestone reviews or NGO verification, so it does not yet enforce TrustTrail's intended admin-approved, milestone-based funding flow.

## Features

- **Campaigns** with a name, beneficiary, goal, and deadline.
- **Public donation history** with pagination (`getDonations`) and on-chain events.
- **Two modes**
  - *Keep-what-you-raise*: the beneficiary can withdraw at any time.
  - *All-or-nothing*: funds are released only if the goal is met; otherwise donors can claim a **refund**.
- **Emergency pause** (owner) for new campaigns and donations. Withdrawals and refunds are never paused, so funds cannot be locked.
- **Early close** by the campaign creator.

## Security measures

| Risk | Mitigation |
|---|---|
| Reentrancy on payouts | `ReentrancyGuard` plus checks-effects-interactions (state updated before sending ETH). A malicious-beneficiary test proves it. |
| Stolen funds | Only the beneficiary can withdraw; only the donor can refund themselves. Even the owner cannot touch campaign funds. |
| Funds locked by admin | Pause never blocks `withdraw` or `refund`. |
| Accidental transfers | No `receive`/`fallback`, so plain ETH sends revert. Money enters only through `donate()`. |
| Bad input | Custom errors validate name length, zero address, zero goal, and past deadlines. |
| Library bugs | Uses audited OpenZeppelin v5.0.2 (`Ownable`, `Pausable`, `ReentrancyGuard`), pinned to an exact version. |
| Accounting mistakes | A test checks that the contract balance always equals the sum of campaign balances. |

## Setup

Requires Node.js 18 or newer. From the repository root, run:

```powershell
Set-Location contracts
npm install
npm run compile
npm test
```

For testnet deployments only, copy `.env.example` to `.env` and add a throwaway wallet key and any optional RPC/explorer settings. `.env` is ignored by Git; never commit a private key.

Other checks:

```powershell
npm run coverage          # test coverage report
npm run gas               # gas usage report
```

## Run locally

```powershell
npm run node              # terminal 1: starts a local blockchain
npm run deploy:local      # terminal 2
npm run demo:local
```

## Deploy to a testnet

1. Create a **new** MetaMask wallet just for this project and export its private key into `.env`.
2. Get free test tokens from a faucet (search for "Base Sepolia faucet" or "Polygon Amoy faucet").
3. Deploy and run the demo:

```powershell
npm run deploy:base       # or: npm run deploy:amoy
npm run demo:base         # or: npm run demo:amoy
```

The deployed address is saved in `deployments/<network>.json`. Paste it into the testnet block explorer (Base Sepolia: sepolia.basescan.org, Polygon Amoy: amoy.polygonscan.com) to show the contract, transactions, and events in your presentation. Source verification is optional and needs `ETHERSCAN_API_KEY`.

## Project structure

```
contracts/DonationTracker.sol              main contract
contracts/mocks/ReentrantBeneficiary.sol   test-only attacker (never deploy)
test/DonationTracker.test.js           full test suite
scripts/deploy.js                      deploy + save address
scripts/demo.js                        sample campaign and donations
hardhat.config.js                      networks and compiler settings
```

## Known limitations (mention these in your report)

- **Unaudited.** Tests reduce risk but are not a substitute for a professional audit.
- **No campaign verification.** Anyone can create a campaign, so a real platform would need identity checks or an approved-creator list.
- **Native token only.** No ERC-20 (stablecoin) donations yet.
- **Pause is owner-controlled** (a single trusted key). A real deployment would use a multisig such as Safe.
- **Donor privacy.** Everything is public on-chain by design.
- **Deadline relies on block timestamps**, which validators can shift by a few seconds. This is harmless here.
- **No fees or minimum donation**, so spam donations are possible (they only cost the spammer gas).

## Ideas for future work

- ERC-20 donations, a minimum donation, campaign metadata (IPFS), a simple web front end, a multisig owner, and a formal audit before any mainnet use.
