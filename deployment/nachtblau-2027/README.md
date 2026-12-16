# NachtBlau production frontend – 16 December 2026

The public frontend snapshot records the deployed Crew and Interactive presentation files. The existing Crew application and Interactive PHP APIs remain on the hosting service. The public snapshot deliberately excludes databases, configuration, account data, server-side code, backups, administration and game runtimes.

The Interactive Astro project builds the project catalogue and detail pages. Run npm ci and npm run verify in interactive-astro. Deploy only the catalogue, its project pages and the referenced Astro assets into the existing site. The generated index and legal placeholder pages are not replacements for the live applications.

The Crew production source is maintained separately on the `codex/crew-production-20261216` branch, based on the matching original application source. The public snapshot here records the actual deployed HTML shell and assets. The source branch integrates the PR #45 improvements while retaining the existing PHP community endpoints. Its locked build reproduces the 100 newly deployed asset hashes. The original HTML shell is retained on the hosting service.

Deployment and rollback require the private verified hosting snapshot and local FTPS keychain. Neither is included here. Restore only the files changed by the release after checking current remote hashes. Existing accounts, databases and game runtimes must remain intact.
