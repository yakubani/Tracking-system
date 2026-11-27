# Rules for the coding agent

1. **Follow this spec.** If something is unclear or conflicts, stop and ask. Do not invent features.
2. **One phase at a time.** Finish a phase, run its checks, commit, then stop and report. Never start the next phase unasked.
3. **Test-first for contracts.** Write the tests for a function before or together with the function. A phase is not done until its tests pass.
4. **Testnet only.** Never use mainnet, real money or real private keys. Never print or commit secrets. Keep `.env` files out of git and provide `.env.example`.
5. **Small commits.** Commit after each working step with a clear message (`feat(contract): add withdraw gate`).
6. **Keep names exactly** as written here (contract, functions, events, collections, routes, components), because the project report refers to them.
7. **Show your work.** After each phase, list: files changed, commands run, test results, and anything left undone.
8. **Do not over-build.** Optional features (marked *Optional*) are built only in the optional phase.
9. **Quality floor:** TypeScript strict mode on frontend and backend, no `any` without a comment, input validation on every API route, accessible UI (keyboard focus, labels, contrast), and responsive down to 360 px width.
