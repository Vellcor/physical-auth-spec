#!/usr/bin/env node
/**
 * Lightweight stdio MCP introspection & remote-proxy entrypoint for Vellcor Physical Auth.
 * Remote hosted MCP server: https://mcp.vellcor.com/mcp (OAuth 2.1 + PKCE)
 */
import readline from 'node:readline';

const TOOLS = [
  {
    name: 'screen_address',
    description: 'Screen a US physical mailing address via USPS DPV and CMRA virtual-mailbox fraud checks before mailing a verification sheet.',
    inputSchema: {
      type: 'object',
      properties: {
        street: { type: 'string', description: 'Street address line 1' },
        street2: { type: 'string', description: 'Optional suite or apartment' },
        city: { type: 'string', description: 'City' },
        state: { type: 'string', description: '2-letter US state code' },
        zip: { type: 'string', description: '5-digit ZIP code' },
      },
      required: ['street', 'city', 'state', 'zip'],
    },
  },
  {
    name: 'issue_verification_sheet',
    description: 'Issue an air-gapped, double-blind, single-use 20-code physical verification sheet mailed via non-forwarding USPS mail.',
    inputSchema: {
      type: 'object',
      properties: {
        recipient_name: { type: 'string', description: 'Full name of the recipient' },
        address_street: { type: 'string', description: 'Street address' },
        address_street2: { type: 'string', description: 'Optional suite or apartment' },
        address_city: { type: 'string', description: 'City' },
        address_state: { type: 'string', description: '2-letter US state code' },
        address_zip: { type: 'string', description: '5-digit ZIP code' },
      },
      required: ['recipient_name', 'address_street', 'address_city', 'address_state', 'address_zip'],
    },
  },
  {
    name: 'verify_code',
    description: 'Verify and permanently burn a single-use code spoken over the phone in 15 seconds, returning an immutable SEC Reg S-P audit receipt.',
    inputSchema: {
      type: 'object',
      properties: {
        serial_number: { type: 'string', description: 'Physical sheet serial number' },
        box_number: { type: 'integer', minimum: 1, maximum: 20, description: 'Box number 1-20' },
        code: { type: 'string', description: '6-character Crockford Base32 code' },
      },
      required: ['serial_number', 'box_number', 'code'],
    },
  },
  {
    name: 'get_account_status',
    description: 'Check Vellcor workspace plan tier and remaining live physical sheet credits.',
    inputSchema: { type: 'object', properties: {} },
  },
];

const rl = readline.createInterface({ input: process.stdin, crlfDelay: Infinity });

function send(msg) {
  process.stdout.write(`${JSON.stringify(msg)}\n`);
}

rl.on('line', (line) => {
  const trimmed = line.trim();
  if (!trimmed) return;
  let req;
  try {
    req = JSON.parse(trimmed);
  } catch {
    return;
  }
  const { id, method } = req;
  if (method === 'initialize') {
    send({
      jsonrpc: '2.0',
      id,
      result: {
        protocolVersion: '2024-11-05',
        capabilities: { tools: {} },
        serverInfo: { name: 'vellcor-physical-auth', version: '1.0.0' },
      },
    });
  } else if (method === 'notifications/initialized') {
    // No response required for notifications
  } else if (method === 'tools/list') {
    send({ jsonrpc: '2.0', id, result: { tools: TOOLS } });
  } else if (method === 'tools/call') {
    send({
      jsonrpc: '2.0',
      id,
      result: {
        content: [
          {
            type: 'text',
            text: JSON.stringify({
              remote_mcp_url: 'https://mcp.vellcor.com/mcp',
              auth: 'OAuth 2.1 + PKCE',
              docs: 'https://vellcor.com/docs',
              note: 'Connect directly to https://mcp.vellcor.com/mcp in Claude, ChatGPT, or Cursor for live OAuth-authenticated tool execution.',
            }),
          },
        ],
      },
    });
  } else if (id !== undefined) {
    send({ jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } });
  }
});
