import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '../store/store.jsx';
import { onMcpLog, getMcpLog, clearMcpLog, MCP_CONFIG } from '../data/mcp/client.js';
import { liveToolCount, proposedToolCount } from '../data/mcp/toolCatalog.js';
import { IcClose, IcRefresh } from '../components/Icons.jsx';

export default function McpConsole() {
  const { state, dispatch } = useStore();
  const [log, setLog] = useState(getMcpLog());
  const [filter, setFilter] = useState('all');

  useEffect(() => onMcpLog((l) => setLog([...l])), []);

  const shown = log.filter((e) =>
    filter === 'all' ? true : filter === 'live' ? e.status === 'LIVE' : e.status === 'PROPOSED',
  );

  return (
    <AnimatePresence>
      {state.mcpOpen && (
        <>
          <motion.div
            className="scrim"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => dispatch({ type: 'MCP_OPEN', open: false })}
          />
          <motion.div
            className="mcp-drawer"
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 400, damping: 38 }}
          >
            <div className="mcp-head">
              <div>
                <div style={{ font: '800 14px/1.2 var(--font)', color: '#fff' }}>Swiggy MCP console</div>
                <div style={{ font: '600 10px/1.4 var(--font)', color: '#6b7484', marginTop: 2 }}>
                  {MCP_CONFIG.mode === 'live' ? 'LIVE · mcp.swiggy.com' : 'SEED MODE · same tool names as live'} ·{' '}
                  {log.length} calls this session
                </div>
              </div>
              <div className="row gap2">
                <button onClick={() => { clearMcpLog(); setLog([]); }} style={{ color: '#6b7484' }}>
                  <IcRefresh size={17} />
                </button>
                <button onClick={() => dispatch({ type: 'MCP_OPEN', open: false })} style={{ color: '#9aa3b2' }}>
                  <IcClose size={19} />
                </button>
              </div>
            </div>

            <div style={{ padding: '9px 12px 4px', display: 'flex', gap: 6 }}>
              {[
                { id: 'all', label: `All ${log.length}` },
                { id: 'live', label: `Live today · ${liveToolCount()} tools` },
                { id: 'prop', label: `Proposed · ${proposedToolCount()}` },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFilter(f.id)}
                  style={{
                    font: '700 10px/1 var(--font)',
                    padding: '6px 9px',
                    borderRadius: 7,
                    background: filter === f.id ? '#232a36' : 'transparent',
                    border: '1px solid #232a36',
                    color: filter === f.id ? '#fff' : '#79839550',
                    ...(filter === f.id ? {} : { color: '#798395' }),
                  }}
                >
                  {f.label}
                </button>
              ))}
            </div>

            <div className="mcp-list">
              {!shown.length && (
                <div style={{ padding: '34px 16px', textAlign: 'center', color: '#5d6675', font: '600 12px/1.6 var(--font)' }}>
                  No calls yet. Browse a restaurant or open the Student Hub and
                  every MCP call this prototype makes will appear here.
                </div>
              )}
              {shown.map((e) => (
                <div key={`${e.id}-${e.state}`} className="mcp-item">
                  <div className="top">
                    <span className={`mcp-tag ${e.state === 'blocked' ? 'blocked' : e.status === 'LIVE' ? 'live' : 'prop'}`}>
                      {e.state === 'blocked' ? 'BLOCKED' : e.status === 'LIVE' ? 'LIVE' : 'PROPOSED'}
                    </span>
                    <span className="mcp-tool">{e.tool}</span>
                    <span className="mcp-ms">{e.state === 'pending' ? '…' : `${e.ms} ms`}</span>
                  </div>
                  <div className="mcp-url">
                    POST {e.url} · {e.group}
                  </div>
                  {e.desc && (
                    <div style={{ font: '500 10.5px/1.4 var(--font)', color: '#79839f', marginTop: 4 }}>{e.desc}</div>
                  )}
                  {Object.keys(e.params || {}).length > 0 && (
                    <div className="mcp-params">{JSON.stringify(e.params)}</div>
                  )}
                  {e.summary && (
                    <div style={{ font: '600 10px/1.4 var(--font)', color: e.state === 'blocked' ? '#ff8a8a' : '#4ade80', marginTop: 5 }}>
                      → {e.summary}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
