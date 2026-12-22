# Vellcor Physical Auth — Open-Source MCP Server & Cryptographic Specification (v1.0)

[![M8ven Score](https://m8ven.ai/badge/mcp/vellcor-physical-auth-spec-vpaapz?v=2cb5795ed3d32b2ef92fe7ed4ef21f83)](https://m8ven.ai/mcp/vellcor-physical-auth-spec-vpaapz?s=readme)

> **Nothing on the internet can be trusted. Physical proof can.**

This repository contains the **open-source MIT-licensed Model Context Protocol (MCP) server** (`mcp-server.mjs` + `Dockerfile`), the double-blind cryptographic specification, and the reference verifier (`verify.ts`) for **Vellcor Physical Auth** (`https://vellcor.com`) — an air-gapped, single-use physical verification system built to stop AI voice-clone wire fraud, deepfake caller spoofing, and remote account takeovers without client apps or hardware tokens.

## Open-Source MCP Server (`mcp-server.mjs`)

The full stdio JSON-RPC 2.0 MCP server implementation is included directly in this repository at [`mcp-server.mjs`](./mcp-server.mjs) (with a ready-to-run [`Dockerfile`](./Dockerfile) and zero external runtime dependencies on Node.js 20+).

### Included MCP Tools
| Tool | Description |
| --- | --- |
| `screen_address` | Screen a US physical mailing address via USPS DPV and CMRA virtual-mailbox fraud checks before mailing a verification sheet. |
| `issue_verification_sheet` | Issue an air-gapped, double-blind, single-use 20-code physical verification sheet mailed via non-forwarding USPS mail. |
| `verify_code` | Verify and permanently burn a single-use 6-character Crockford Base32 code spoken over the phone in 15 seconds, returning an immutable SEC Reg S-P audit receipt. |
| `get_account_status` | Check Vellcor workspace plan tier and remaining live physical sheet credits. |

### Running the Open-Source MCP Server Locally (stdio)
```bash
git clone https://github.com/Vellcor/physical-auth-spec.git
cd physical-auth-spec
node mcp-server.mjs
```

Or via Docker:
```bash
docker build -t vellcor-physical-auth-mcp .
docker run -i --rm vellcor-physical-auth-mcp
```

### Hosted Remote MCP Endpoint (OAuth 2.1 + PKCE)
For 1-click hosted OAuth 2.1 + PKCE execution in Claude, ChatGPT, or Cursor without running Docker locally, connect directly to:
- `https://mcp.vellcor.com/mcp`

## Why Publish an Open Specification & MCP Server?

Chief Compliance Officers (CCOs), FinTech security engineers, and institutional auditors should never have to trust "black-box security claims." Vellcor's core security guarantee is structural:

1. **Zero Plaintext Storage (Double-Blind Custody):** Every 20-code physical sheet is generated in volatile memory, hashed immediately with **Argon2id + a hardware KMS pepper**, and dispatched directly to duplex print fulfillment. Plaintext codes are never written to any database, log, or S3 bucket.
2. **Split-Store Blast-Radius Isolation:**
   - `ops_db` — Organizations, advisors, client aliases, and 30-day auto-purged mailing addresses (zero financial PII, zero code hashes).
   - `vault_db` — Cryptographic Argon2id hashes of single-use Crockford Base32 codes (zero names, zero addresses).
   - `audit_db` — Append-only WORM verification receipts for SEC Reg S-P (`17 CFR § 248.30`) and Advisers Act Rule 204-2 retention.
3. **Physical Footprint & Non-Forwarding Controls:**
   - Automated **USPS Delivery Point Validation (DPV)** requiring exact primary + secondary (`Suite`/`Apt`) match (`dpv_match_code = 'Y'`).
   - Automated **CMRA (Commercial Mail Receiving Agency)** screening blocking UPS Stores, virtual mailboxes, and vacant drops.
   - Mandatory **`RETURN SERVICE REQUESTED`** postal endorsement preventing unauthorized USPS mail forwarding.

## Code Entropy & Format

- **Alphabet:** Crockford Base32 (`0123456789ABCDEFGHJKMNPQRSTVWXYZ` — omits visually ambiguous `I`, `L`, `O`, `U` for 100% phone legibility with older clients).
- **Length:** 6 characters formatted as `XXX-XXX` (e.g., `K7X-9M4`) = **30 bits of entropy** ($32^6 = 1,073,741,824$ combinations per box).
- **Single-Use Burn & Lockout:** Each box (`#01`–`#20`) is permanently burned on first match and locked after 5 consecutive failed attempts, making online brute-force mathematically infeasible ($< 5 \times 10^{-9}$ guess probability per box).

## Cryptographic Hashing Scheme

```text
normalized_code = normalize_crockford(spoken_code)  // uppercase, strip hyphens/spaces, I/L->1, O->0
input_material  = HMAC-SHA256(key = KMS_PEPPER, msg = card_id || ":" || box_number || ":" || normalized_code)
stored_hash     = Argon2id(password = input_material, salt = CSPRNG(16), m = 65536 KiB, t = 3, p = 1)
```

Even a full SQL dump of `vault_db` without access to the hardware KMS pepper cannot offline-crack any unused box code.

## Quick Links
- **Production Portal & Live Sandbox:** https://vellcor.com
- **CCO Security & SEC Reg S-P Brief:** https://vellcor.com/security
- **Free SEC Reg S-P WSP Policy Generator:** https://vellcor.com/tools/reg-sp-wsp-generator
- **Remote MCP Server (OAuth 2.1 + PKCE):** `https://mcp.vellcor.com/mcp`

## License
The MCP server (`mcp-server.mjs`), `Dockerfile`, cryptographic specification, and reference verifier (`verify.ts`) are all released under the **MIT License** (see [`LICENSE`](./LICENSE)).
