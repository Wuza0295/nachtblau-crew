# NachtBlau production frontend – 16 December 2026

The public frontend snapshot records the deployed Crew and Interactive presentation files. The existing Crew application and Interactive PHP APIs remain on the hosting service. The public snapshot deliberately excludes databases, configuration, account data, server-side code, backups, administration and game runtimes.

The Interactive Astro project builds the project catalogue and detail pages. Run npm ci and npm run verify in interactive-astro. Deploy only the catalogue, its project pages and the referenced Astro assets into the existing site. The generated index and legal placeholder pages are not replacements for the live applications.

The Crew repository application is the PR #45 development baseline. The live Crew frontend uses a different build and PHP backend. The production overlay preserves that frontend and applies the domain metadata, sitemap, robots and accessibility refinements independently. The public frontend snapshot cannot rebuild the original live Crew bundle.

Deployment and rollback require the private verified hosting snapshot and local FTPS keychain. Neither is included here. Restore only the files changed by the release after checking current remote hashes. Existing accounts, databases and game runtimes must remain intact.
