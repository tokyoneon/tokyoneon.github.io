---
name: cipher-audit
description: Evaluate a server's TLS cipher suites by reconciling Nmap ssl-enum-ciphers, TestSSL and sslscan against a known-weak cipher list. Use when asked to check, test, or grade cipher suites, TLS encryption strength, or forward secrecy on a host.
source: https://tokyoneon.github.io/skills/cipher-audit/SKILL.md
---

# Cipher suite audit

Implements https://tokyoneon.github.io/atfm/transport-layer-security/weak-tls-configuration-weak-cipher-suites

Audit only the server the user names. Ask for it if it is missing; never guess.

Test by fully qualified domain name, never by IP address. A certificate binds to a domain name, so scanning an address returns trust failures that say nothing about the cipher configuration, and a shared address may answer with a different configuration when SNI is absent.

SSL Labs is part of the manual procedure but not of this skill: it publishes results to a public archive, so never submit a hostname on the user's behalf.

## 1. Collect

```bash
curl -sO https://tokyoneon.github.io/resources/weak_ciphers.txt
nmap -Pn -p443 --script ssl-enum-ciphers "$TARGET"
testssl --color 0 --quiet -E "$TARGET"
sslscan --no-colour "$TARGET"
```

Nmap and TestSSL both emit IANA names, so one pipeline compares either against the list:

```bash
<nmap|testssl output> | grep -oE 'TLS_[A-Z0-9_]+' | sort -u | grep -xF -f weak_ciphers.txt
```

sslscan emits OpenSSL names and needs translating first (requires OpenSSL 1.1.1+):

```bash
sslscan --no-colour "$TARGET" | awk '/^(Accepted|Preferred)/ {print $5}' \
  | while read -r c; do openssl ciphers -V -stdname "$c" 2>/dev/null | awk '{print $3}'; done \
  | sort -u | grep -xF -f weak_ciphers.txt
```

## 2. Reconcile

- Nmap and TestSSL should produce identical comparisons. A difference means a run did not complete, not that the server changed -- re-run before reporting either.
- The sslscan comparison is never exhaustive: suites the local OpenSSL does not implement, including most export and anonymous suites, will not translate. Prefer Nmap or TestSSL as the source of record.
- Report a disagreement between tools as a finding rather than picking a winner.

## 3. Grade

Report the FIRST verdict that applies. WEAK is a strength gap (the encryption itself is degraded); INCOMPLETE is a scope gap (full strength, not comprehensive).

- **FAIL** -- any NULL or EXPORT suite. The handshake completes and authenticates, then application data crosses the network in plaintext. Read the encryption column (`None`, `0 bits`), not the suite name: `NULL-SHA256` still says `SHA256`.
- **FAIL** -- any RC4, DES, 3DES or MD5 suite: a known-broken primitive with published attacks.
- **FAIL** -- SSLv2, SSLv3, TLS 1.0 or TLS 1.1 enabled. No AEAD suite exists below TLS 1.2, so every suite reachable over those versions is CBC or RC4.
- **WEAK** -- any CBC-mode suite. OWASP requires AEAD (AES-GCM or ChaCha20-Poly1305).
- **INCOMPLETE** -- any `TLS_RSA_*`, `TLS_DH_*` or `TLS_ECDH_*` key exchange: no forward secrecy, so recorded sessions stay decryptable if the private key is later disclosed. Static `TLS_ECDH_*` is not ephemeral `TLS_ECDHE_*`.
- **PASS** -- AEAD suites with forward secrecy only.

Out of scope, do not grade: absent TLS 1.3 and protocol-version support generally belong to the deprecated-versions test, and certificate problems (expiry, chain, hostname mismatch) are a separate finding -- the suites a server offers are not determined by its certificate. Nmap's per-suite letter grades rate each suite in isolation and ignore protocol version; `least strength` is the summary line.

## 4. Conclude

Three lines, no more: the verdict, the exact suite that set it, and the single highest-value change to make.
