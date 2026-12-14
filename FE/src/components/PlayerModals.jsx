import React from 'react';
import GraphCanvas from './GraphCanvas';

export function MinimapModal({ open, story, activePathIds, onClose }) {
  if (!open || !story) return null;

  return (
    <div className="minimap-modal-overlay" onClick={onClose}>
      <div className="minimap-card" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
            borderBottom: '2px solid #000',
            paddingBottom: 12
          }}
        >
          <div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22 }}>
              TOPOLOGICAL STORY GRAPH MINIMAP
            </h2>
            <p style={{ fontSize: 13, fontWeight: 700, color: '#555' }}>
              Active traversal path is highlighted in bright neon
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="close-btn"
            style={{ fontSize: 24, fontWeight: 900, background: 'none', border: 'none', cursor: 'pointer' }}
          >
            &times;
          </button>
        </div>

        <div
          style={{
            background: '#f8f9fa',
            border: '2px solid #000',
            borderRadius: 16,
            overflow: 'hidden'
          }}
        >
          <GraphCanvas story={story} width={800} height={420} activePath={activePathIds} />
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 14,
            flexWrap: 'wrap',
            gap: 10
          }}
        >
          <div style={{ display: 'flex', gap: 8, fontSize: 12, fontWeight: 800, flexWrap: 'wrap' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#ffd731', border: '1px solid #000' }} />
              Start
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#4da2ff', border: '1px solid #000' }} />
              Scene
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#34d399', border: '1px solid #000' }} />
              Good Ending
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 10, height: 10, borderRadius: '50%', background: '#fb923c', border: '1px solid #000' }} />
              Tragic Ending
            </span>
          </div>
          <button type="button" className="hud-btn" onClick={onClose}>
            Close Minimap
          </button>
        </div>
      </div>
    </div>
  );
}

export function CheckpointsModal({ open, slots, onSaveSlot, onRestoreSlot, onClose }) {
  if (!open) return null;

  return (
    <div className="minimap-modal-overlay" onClick={onClose}>
      <div className="minimap-card" style={{ maxWidth: 540 }} onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
            borderBottom: '2px solid #000',
            paddingBottom: 12
          }}
        >
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 20 }}>SAVED TIMELINE CHECKPOINTS</h2>
          <button
            type="button"
            onClick={onClose}
            className="close-btn"
            style={{ fontSize: 24, fontWeight: 900, background: 'none', border: 'none', cursor: 'pointer' }}
          >
            &times;
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 18 }}>
          {slots.map((slot, idx) =>
            slot ? (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: '#fff',
                  border: '2px solid #000',
                  borderRadius: 12,
                  padding: '12px 16px',
                  boxShadow: '3px 3px 0 #000',
                  gap: 10,
                  flexWrap: 'wrap'
                }}
              >
                <div>
                  <strong>
                    Slot #{idx + 1}: {slot.nodeTitle}
                  </strong>
                  <div style={{ fontSize: 12, color: '#555', fontWeight: 700 }}>
                    Saved: {slot.timestamp} ({(slot.traversalPath || []).length} scenes)
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button type="button" className="hud-btn" onClick={() => onRestoreSlot(idx)}>
                    Restore
                  </button>
                  <button type="button" className="hud-btn" onClick={() => onSaveSlot(idx)}>
                    Overwrite
                  </button>
                </div>
              </div>
            ) : (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  background: '#f8f8f8',
                  border: '2px dashed #000',
                  borderRadius: 12,
                  padding: '12px 16px'
                }}
              >
                <span style={{ fontWeight: 700, color: '#666' }}>Slot #{idx + 1}: Empty Checkpoint</span>
                <button type="button" className="hud-btn" onClick={() => onSaveSlot(idx)}>
                  + Save Here
                </button>
              </div>
            )
          )}
        </div>

        <div style={{ textAlign: 'right' }}>
          <button type="button" className="hud-btn" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}

export function JourneyModal({ open, chronicle, onCopy, onDownload, onClose }) {
  if (!open) return null;

  return (
    <div className="minimap-modal-overlay" onClick={onClose}>
      <div className="minimap-card" style={{ maxWidth: 680 }} onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 16,
            borderBottom: '2px solid #000',
            paddingBottom: 12
          }}
        >
          <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 22 }}>📜 STORY JOURNEY CHRONICLE</h2>
          <button
            type="button"
            onClick={onClose}
            className="close-btn"
            style={{ fontSize: 24, fontWeight: 900, background: 'none', border: 'none', cursor: 'pointer' }}
          >
            &times;
          </button>
        </div>

        <div
          style={{
            background: '#fafafa',
            border: '2px solid #000',
            borderRadius: 16,
            padding: 20,
            fontFamily: 'monospace',
            fontSize: 13,
            lineHeight: 1.6,
            maxHeight: 350,
            overflowY: 'auto',
            whiteSpace: 'pre-wrap'
          }}
        >
          {chronicle}
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 18, flexWrap: 'wrap' }}>
          <button type="button" className="hud-btn" onClick={onCopy}>
            📋 Copy to Clipboard
          </button>
          <button type="button" className="hud-btn active" onClick={onDownload}>
            💾 Download TXT
          </button>
          <button type="button" className="hud-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
