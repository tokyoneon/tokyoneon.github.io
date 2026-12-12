---
name: hsts-audit
description: Evaluate a server's HTTP Strict Transport Security configuration by reconciling a cURL GET against an Nmap http-security-headers scan. Use when asked to check, test, or grade HSTS on a URL or hostname.
source: https://tokyoneon.github.io/skills/hsts-audit/SKILL.md
---

# HSTS audit

Audit only the server the user names. Ask for it if it is missing; never guess.

## 1. Collect

Run both, and keep the raw output of each:

- `curl -X GET --output /dev/null -skLD - "$TARGET" | rg -Pi '^strict-transport-security:.*'`
  Use `-X GET`, never `-I`: a server that rejects `HEAD` reports a false negative.
  Match the header name only. Requiring a well-formed `max-age=\d+` hides quoted values, spaced `=`, and headers with no `max-age` at all.
- `nmap -Pn -p443 --script http-security-headers "$TARGET"`

Only the header on the **final HTTPS response** counts. `-L` prints every redirect hop, and browsers ignore an HSTS header delivered over plain HTTP; `-k` ignores certificate errors, which a browser would refuse to click through. Re-run without `-k` before passing a server.

## 2. Reconcile

The two methods differ, so treat a disagreement as a finding rather than picking a winner:

- Present in both -> the header is real; grade it.
- cURL only -> the server rejects Nmap's `HEAD` request. Report the header as present and the Nmap result as a false negative.
- Nmap only -> re-run cURL without `-L`; the header may be set on a redirect hop only, which does not protect the final origin.
- Neither -> HSTS is missing.

## 3. Grade

Read `max-age` even when quoted (`max-age="31536000"`) or spaced (`max-age = 31536000`). Report the FIRST verdict that applies. WEAK is a strength gap (the policy itself is degraded); INCOMPLETE is a scope gap (full strength for the server named, but not comprehensive).

- **FAIL** -- header absent, or present only on an HTTP/redirect hop instead of the final HTTPS response.
- **FAIL** -- `max-age=0`. An off switch, not a weak setting: it deletes the host from the browser's HSTS list and nullifies `includeSubDomains` with it. Never report it as "supported".
- **WEAK** -- `max-age` under `31536000` (one year). Convert to days and say how long a returning visitor stays unprotected.
- **INCOMPLETE** -- `includeSubDomains` absent: subdomains stay reachable over HTTP, opening cookie injection against the parent domain.
- **INCOMPLETE** -- `preload` absent: the first-ever visit from a browser is unprotected.
- **PASS** -- `max-age` at or above `31536000` with both directives. Below `63072000`, note that OWASP recommends two years.

`preload` does nothing on its own: the domain must be submitted at hstspreload.org, which requires `includeSubDomains` and at least one year -- so a `preload` sent alongside a WEAK or INCOMPLETE finding is cosmetic, and worth saying. Preloading is also effectively irreversible, so recommend it as a deliberate decision, not a checkbox.

## 4. Conclude

Three lines, no more: the verdict, the exact header value observed, and the single highest-value change to make.
