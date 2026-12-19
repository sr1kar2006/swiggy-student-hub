// ============================================================
// Swiggy MCP client
//
// MODE = 'seed'  -> resolve from local fixtures behind a realistic latency.
// MODE = 'live'  -> POST JSON-RPC to the real Streamable-HTTP MCP endpoints
//                   with a bearer token from the OAuth 2.1 + PKCE flow.
//
// Flipping to live needs no screen changes: every screen already calls
// mcp(server, tool, params) with the real tool names.
// ============================================================

import { SERVERS, toolMeta } from './toolCatalog.js';
import { handle } from './adapters.js';

export const MCP_CONFIG = {
  mode: 'seed', // 'seed' | 'live'
  accessToken: null, // set after the OAuth 2.1 + PKCE exchange
  /** Safety: never let a demo click place a real, non-cancellable order. */
  allowWriteTools: false,
  latency: [220, 560],
};

const listeners = new Set();
let logSeq = 0;
const logEntries = [];

export function onMcpLog(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function getMcpLog() {
  return logEntries;
}

export function clearMcpLog() {
  logEntries.length = 0;
  listeners.forEach((f) => f(logEntries));
}

function emit(entry) {
  logEntries.unshift(entry);
  if (logEntries.length > 120) logEntries.pop();
  listeners.forEach((f) => f(logEntries));
}

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function rndLatency() {
  const [a, b] = MCP_CONFIG.latency;
  return a + Math.random() * (b - a);
}

/**
 * Call a Swiggy MCP tool.
 * @param {'food'|'im'|'dineout'} server
 * @param {string} tool  real MCP tool name, or a `namespace.tool` proposal
 * @param {object} params
 */
export async function mcp(server, tool, params = {}) {
  const meta = toolMeta(tool);
  const started = performance.now();
  const id = ++logSeq;

  const entry = {
    id,
    at: new Date(),
    server,
    url: SERVERS[server]?.url || `https://mcp.swiggy.com/${server}`,
    tool,
    status: meta.status,
    group: meta.group,
    desc: meta.desc,
    params,
    mode: MCP_CONFIG.mode,
    state: 'pending',
    ms: 0,
    summary: '',
  };
  emit(entry);

  // ---- guard: write tools are blocked unless explicitly unlocked ----------
  if (meta.guard && !MCP_CONFIG.allowWriteTools) {
    await wait(140);
    entry.state = 'blocked';
    entry.ms = Math.round(performance.now() - started);
    entry.summary = 'blocked by prototype guard — would place a real order';
    emit({ ...entry });
    // Fall through to the simulated result so the journey still completes.
  }

  let result;
  if (MCP_CONFIG.mode === 'live' && !meta.guard) {
    try {
      result = await liveCall(server, tool, params);
      entry.state = 'ok';
    } catch (err) {
      entry.state = 'error';
      entry.summary = String(err.message || err);
      emit({ ...entry });
      result = await handle(server, tool, params); // graceful fallback
      entry.state = 'fallback';
    }
  } else {
    await wait(rndLatency());
    result = await handle(server, tool, params);
    if (entry.state === 'pending') entry.state = 'ok';
  }

  entry.ms = Math.round(performance.now() - started);
  entry.summary = entry.summary || summarise(result);
  entry.result = result;
  emit({ ...entry });
  return result;
}

function summarise(result) {
  if (Array.isArray(result)) return `${result.length} result${result.length === 1 ? '' : 's'}`;
  if (result && typeof result === 'object') {
    if (Array.isArray(result.items)) return `${result.items.length} items`;
    if (Array.isArray(result.results)) return `${result.results.length} results`;
    if (result.id) return `id ${result.id}`;
    return `${Object.keys(result).length} fields`;
  }
  return 'ok';
}

/** Real JSON-RPC call over Streamable HTTP. */
async function liveCall(server, tool, params) {
  const url = SERVERS[server]?.url;
  if (!url) throw new Error(`unknown server ${server}`);
  if (!MCP_CONFIG.accessToken) throw new Error('no access token — run the OAuth 2.1 + PKCE flow');

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      accept: 'application/json, text/event-stream',
      authorization: `Bearer ${MCP_CONFIG.accessToken}`,
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: Math.floor(Math.random() * 1e6),
      method: 'tools/call',
      params: { name: tool, arguments: params },
    }),
  });
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`);
  const json = await res.json();
  if (json.error) throw new Error(json.error.message || 'tool error');
  const content = json.result?.content?.[0];
  if (content?.type === 'text') {
    try {
      return JSON.parse(content.text);
    } catch {
      return content.text;
    }
  }
  return json.result;
}

/** The JSON-RPC body a given call would send — shown in the MCP console. */
export function rpcPayload(server, tool, params) {
  return JSON.stringify(
    { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: tool, arguments: params } },
    null,
    2,
  );
}
