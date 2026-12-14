import React from 'react';
import { graphStudio } from '../services/graphStudio';

export default function DiagnosticsModal({ story, onClose }) {
  if (!story) return null;

  const analysis = graphStudio.analyzeGraph(story);
  const statusBg =
    analysis.status === 'EXCELLENT'
      ? '#34d399'
      : analysis.status === 'GOOD_WITH_WARNINGS'
        ? '#ffd731'
        : '#f87171';

  return (
    <div className="modal" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: 640 }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h3 style={{ fontSize: 20 }}>GRAPH AUDIT: {(story.title || 'STORY').toUpperCase()}</h3>
          <button type="button" onClick={onClose} className="close-btn">
            &times;
          </button>
        </div>

        <div style={{ padding: '10px 0' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 16,
              flexWrap: 'wrap',
              gap: 8
            }}
          >
            <span
              style={{
                background: statusBg,
                padding: '6px 16px',
                borderRadius: 100,
                border: '2px solid #000',
                fontWeight: 800,
                fontSize: 13
              }}
            >
              STATUS: {analysis.status}
            </span>
            <span style={{ fontWeight: 800, fontSize: 13 }}>
              Reachability: {analysis.metrics.reachabilityScore}
            </span>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))',
              gap: 10,
              marginBottom: 16
            }}
          >
            <div style={{ background: '#f8f8f8', border: '2px solid #000', borderRadius: 12, padding: 10, textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20 }}>{analysis.metrics.nodeCount}</div>
              <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase' }}>Vertices (Nodes)</div>
            </div>
            <div style={{ background: '#f8f8f8', border: '2px solid #000', borderRadius: 12, padding: 10, textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20 }}>{analysis.metrics.edgeCount}</div>
              <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase' }}>Edges (Choices)</div>
            </div>
            <div style={{ background: '#f8f8f8', border: '2px solid #000', borderRadius: 12, padding: 10, textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20 }}>{analysis.metrics.branchingFactor}</div>
              <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase' }}>Branch Factor</div>
            </div>
            <div style={{ background: '#f8f8f8', border: '2px solid #000', borderRadius: 12, padding: 10, textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20 }}>{analysis.metrics.maxDepth}</div>
              <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase' }}>Max Story Depth</div>
            </div>
            <div style={{ background: '#f8f8f8', border: '2px solid #000', borderRadius: 12, padding: 10, textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20 }}>{analysis.metrics.narrativeEntropy}</div>
              <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase' }}>Entropy (H)</div>
            </div>
          </div>

          {analysis.errors.length > 0 && (
            <div
              style={{
                background: '#fee2e2',
                border: '2px solid #ef4444',
                borderRadius: 12,
                padding: 12,
                marginBottom: 12
              }}
            >
              <strong style={{ color: '#b91c1c' }}>
                ⚠️ Critical Topology Errors ({analysis.errors.length}):
              </strong>
              <ul style={{ margin: '6px 0 0 18px', color: '#7f1d1d', fontSize: 13 }}>
                {analysis.errors.map((err, i) => (
                  <li key={i}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {analysis.warnings.length > 0 && (
            <div
              style={{
                background: '#fef3c7',
                border: '2px solid #f59e0b',
                borderRadius: 12,
                padding: 12,
                marginBottom: 12
              }}
            >
              <strong style={{ color: '#b45309' }}>⚡ Graph Warnings ({analysis.warnings.length}):</strong>
              <ul style={{ margin: '6px 0 0 18px', color: '#78350f', fontSize: 13 }}>
                {analysis.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </ul>
            </div>
          )}

          {analysis.errors.length === 0 && analysis.warnings.length === 0 && (
            <div
              style={{
                background: '#ecfdf5',
                border: '2px solid #10b981',
                borderRadius: 12,
                padding: 14,
                textAlign: 'center',
                fontWeight: 800,
                color: '#065f46'
              }}
            >
              ✨ Complete Graph Structural Health: Directed Acyclic Structure is fully reachable without dead ends!
            </div>
          )}
        </div>

        <div className="form-actions">
          <button type="button" className="primary-btn" onClick={onClose}>
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
