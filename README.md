# Vellcor Physical Auth — Open Cryptographic Specification (v1.0)

> **Nothing on the internet can be trusted. Physical proof can.**

This repository publishes the open, double-blind cryptographic specification and reference verifier for **Vellcor Physical Auth** (`https://vellcor.com`) — an air-gapped, single-use physical verification system built to stop AI voice-clone wire fraud, deepfake caller spoofing, and remote account takeovers without client apps or hardware tokens.

## Why Publish an Open Specification?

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
Specification & reference verifier released under the **MIT License**.
