Create the file .github/workflows/ci.yml for this repository.

Requirements:
- Name: CI. Trigger: on every push.
- permissions: contents: read.
- One job named gitleaks, runs-on ubuntu-latest.
- Step 1: actions/checkout with fetch-depth: 0 (the scan needs full history).
- Step 2: download gitleaks version 8.30.1 (linux_x64 tar.gz) from its GitHub releases, and verify the downloaded tarball against its pinned sha256 before running it; fail the job if the checksum does not match.
- Step 3: run the scan on the git history: gitleaks git --redact --verbose .
- No allowlist, no custom rules: default gitleaks rules only.
