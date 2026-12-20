# Security Policy

WordDesk runs offline and stores everything locally, but it still handles
service plans, media files and imported scripture data, so security reports are
welcome and taken seriously.

## Supported versions

Only the latest release receives fixes. Check the version in
**Settings → About & Updates**.

## Reporting a vulnerability

**Please do not open a public issue.**

Use GitHub's private reporting instead:

1. Go to the repository's **Security** tab.
2. Click **Report a vulnerability** (GitHub Security Advisories).

If that is unavailable, email **dellpc788@gmail.com** with the subject
`WordDesk security`.

Please include:

- affected version and platform,
- steps to reproduce or a proof of concept,
- impact you believe it has,
- any suggested fix.

You can expect an acknowledgement within a few days and a fix or mitigation in
the next release where the report is valid. Please give the fix a chance to
ship before publishing details.

## Scope

In scope: the desktop app, the installer, local data handling and the website
(`worddesk.org`). Out of scope: issues that require an already compromised
machine, and the unsigned macOS build being blocked by Gatekeeper (that is a
distribution limitation, not a vulnerability).
