# Security Policy

## Supported Versions

| Version           | Supported |
| ----------------- | --------- |
| `main` (latest)   | Yes       |
| Earlier snapshots | No        |

## Reporting a Vulnerability

Please **do not** open a public GitHub Issue for security vulnerabilities.

Instead, report vulnerabilities privately using **GitHub Private Vulnerability Reporting** (Repository → **Security** → **Report a vulnerability**).

When reporting, please include:

- A clear description of the vulnerability and its potential impact
- Affected component(s) or file(s)
- Minimal reproduction steps or proof of concept
- Suggested remediation, if any

## Response Timeline

- **Acknowledgement**: within 72 hours
- **Triage & assessment**: within 7 days
- **Fix & disclosure coordination**: as soon as reasonably possible based on severity

## Security Expectations for Contributors

- Avoid `v-html`, `innerHTML`, `eval`, and `new Function` inside components and utilities.
- Validate and sanitize any user-provided URLs or rich content at the application boundary.
- Wrap browser APIs (`localStorage`, `sessionStorage`, etc.) defensively to avoid crashes in restricted environments.
- Keep dependencies up to date (Dependabot is enabled for npm and GitHub Actions).
