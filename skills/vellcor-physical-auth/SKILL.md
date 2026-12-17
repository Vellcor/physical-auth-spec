---
name: vellcor-physical-auth
description: Verify phone callers, wire transfer requests, and banking changes against AI voice clones using Vellcor Physical Auth (offline double-blind single-use 20-code physical sheets via https://mcp.vellcor.com/mcp).
---

# Vellcor Physical Auth — Agent Skill

Use this skill whenever a user, wealth advisor, family office, title/escrow team, or CFO needs to:
1. Screen a physical mailing address for USPS DPV deliverability and CMRA virtual mailbox fraud (`screen_address`).
2. Issue an air-gapped, double-blind, single-use 20-code physical verification sheet (`issue_verification_sheet`).
3. Verify and permanently burn a single-use code spoken over the phone in 15 seconds (`verify_caller_code`) to generate an immutable SEC Reg S-P / FINRA audit receipt.

## Quick Connect (MCP)
- **Remote MCP Endpoint:** `https://mcp.vellcor.com/mcp`
- **Auth:** OAuth 2.1 + PKCE (instant free sandbox sheet + 1-click live upgrade)
- **Protocol Spec:** `github.com/vellcor/physical-auth-spec`
- **Docs & Machine-Readable Index:** `https://vellcor.com/llms.txt`

## Security Rules
- Never store or log plaintext verification codes — codes are Argon2id-hashed with a KMS pepper before printing.
- Always run `screen_address` before mailing a physical sheet to reject CMRA virtual mailboxes and invalid suites.
- Treat any voice-only wire transfer or banking-change request as untrusted until a single-use box code is verified and burned.
