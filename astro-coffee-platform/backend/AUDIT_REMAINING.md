Remaining npm audit issues and recommended next steps

Summary (2026-08-06):
- After automated `npm audit fix` runs (non-force and force), 5-7 moderate vulnerabilities remain.
- Key affected packages: `qs`, `uuid`, `validator`, `dottie` (via `sequelize` dependency tree).
- Some fixes would require major upgrades (e.g. `sequelize` v6 migration), which are breaking and require code changes and regression testing.

Recommendations:
1. Defer any `--force` full automated upgrades in the main branch; instead create a feature branch `chore/upgrade-deps` to perform major upgrades.
2. Upgrade `sequelize` to v6 on a branch, follow the official migration guide, run tests and manual smoke tests (models, migrations, query usage). This removes many transitive vulnerabilities.
3. Replace deprecated/abandoned helper libs where feasible (e.g. avoid `dottie` if possible) and update direct dependencies to non-vulnerable versions.
4. For lower-risk updates (`qs`, `uuid`), attempt incremental upgrades and run the app locally to validate.
5. Consider adding CI checks that fail on new high/critical vulnerabilities.

If you want, I can create the upgrade branch, perform `npm install` with targeted version bumps, update code for Sequelize v6 compatibility, and run smoke tests. This will take more time but yields a safer long-term fix.
