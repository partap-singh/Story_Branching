import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../services/dataService';
import { BrandLogo, MarqueeStrip, ProfileMenu } from '../components/Navbar';
import DiagnosticsModal from '../components/DiagnosticsModal';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80';

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [auditStory, setAuditStory] = useState(null);

  const loadStories = async () => {
    setLoading(true);
    try {
      const list = await dataService.getStories();
      setStories(list);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadStories();
  }, []);

  const stats = useMemo(() => {
    let totalNodes = 0;
    let totalEdges = 0;
    let publishedCount = 0;

    stories.forEach((s) => {
      if (s.status === 'published') publishedCount++;
      if (s.nodes) {
        totalNodes += s.nodes.length;
        s.nodes.forEach((n) => {
          if (n.choices) totalEdges += n.choices.length;
        });
      }
    });

    const avgBranching = totalNodes > 0 ? (totalEdges / totalNodes).toFixed(2) : '0.0';
    return { totalStories: stories.length, totalNodes, avgBranching, publishedCount };
  }, [stories]);

  const handleRestoreSamples = async () => {
    if (!user || user.role !== 'Admin') {
      alert('Only Administrator accounts can restore sample datasets.');
      return;
    }
    if (
      !window.confirm(
        'This will restore all 4 pre-built high-concept genre stories (Fantasy, Cyberpunk, Sci-Fi, Mystery). Proceed?'
      )
    ) {
      return;
    }
    await dataService.restoreSampleStories();
    alert('Sample multi-genre story library restored successfully!');
    loadStories();
  };

  const handleExportJson = async () => {
    const list = await dataService.getStories();
    const blob = new Blob([JSON.stringify(list, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Story_Branching_Dataset_${Date.now()}.json`;
    a.click();
  };

  const handleCloneStory = async (storyId) => {
    const story = await dataService.getStoryById(storyId);
    if (!story) return;

    const idMap = new Map();
    (story.nodes || []).forEach((n) => {
      idMap.set(n.id, `node_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`);
    });

    const clonedNodes = (story.nodes || []).map((n) => ({
      ...n,
      id: idMap.get(n.id),
      choices: (n.choices || []).map((c) => ({
        id: `c_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        text: c.text,
        targetNodeId: idMap.get(c.targetNodeId) || c.targetNodeId
      }))
    }));

    const clonedStory = {
      ...story,
      id: `story_${Date.now()}`,
      title: `${story.title} (Clone)`,
      status: 'draft',
      nodes: clonedNodes,
      startNodeId: idMap.get(story.startNodeId) || (clonedNodes[0] ? clonedNodes[0].id : null)
    };

    await dataService.saveStory(clonedStory);
    alert(`Cloned '${story.title}' successfully as a new draft!`);
    loadStories();
  };

  const handleDeleteStory = async (storyId) => {
    if (!window.confirm('Are you sure you want to permanently delete this story?')) return;
    await dataService.deleteStory(storyId);
    alert('Story deleted successfully!');
    loadStories();
  };

  return (
    <div className="admin-page">
      <MarqueeStrip text="⚡ ADMIN DASHBOARD • DIRECTED GRAPH (DAG) VALIDATOR • AI STORY CO-PILOT • TOPOLOGICAL ANALYZER •" />

      <header className="navbar">
        <BrandLogo label="STORY ENGINE ADMIN" to="/" />
        <ul className="nav-links">
          <li>
            <Link to="/" className="nav-pill">
              Home
            </Link>
          </li>
          <li>
            <Link to="/admin" className="nav-pill active">
              Dashboard
            </Link>
          </li>
          <li>
            <Link to="/stories" className="nav-pill">
              Reader View
            </Link>
          </li>
          <li>
            <ProfileMenu />
          </li>
        </ul>
      </header>

      <div className="admin-container">
        <main>
          <div className="dashboard-title">
            <div>
              <h2>STORY MANAGEMENT DASHBOARD</h2>
              <p style={{ fontWeight: 700, color: 'var(--color-carbon)' }}>
                Construct branching storylines, validate directed graph integrity, and run AI narrative simulations.
              </p>
            </div>
            <div className="header-actions">
              <button type="button" className="secondary-btn" onClick={handleRestoreSamples}>
                🔄 Seed 4 Core Presets
              </button>
              <button type="button" className="secondary-btn" onClick={handleExportJson}>
                💾 Export JSON
              </button>
              <button type="button" className="primary-btn" onClick={() => navigate('/studio')}>
                + Create New Story
              </button>
            </div>
          </div>

          <section className="analytics-grid">
            <div className="analytics-card" style={{ background: 'var(--color-sunburst)' }}>
              <div className="analytics-num">{stats.totalStories}</div>
              <div className="analytics-label">Total Stories</div>
            </div>
            <div className="analytics-card" style={{ background: '#dceeff' }}>
              <div className="analytics-num">{stats.totalNodes}</div>
              <div className="analytics-label">Total Scene Vertices</div>
            </div>
            <div className="analytics-card" style={{ background: '#55db9c' }}>
              <div className="analytics-num">{stats.avgBranching}</div>
              <div className="analytics-label">Avg Branching Factor</div>
            </div>
            <div className="analytics-card" style={{ background: '#e9ccff' }}>
              <div className="analytics-num">{stats.publishedCount}</div>
              <div className="analytics-label">Published In Library</div>
            </div>
          </section>

          <section className="stories-container">
            {loading ? (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 48, fontWeight: 800 }}>
                Loading stories...
              </div>
            ) : stories.length === 0 ? (
              <div
                className="empty-state"
                style={{
                  gridColumn: '1 / -1',
                  border: '3px dashed #000',
                  borderRadius: 24,
                  padding: '48px 24px',
                  textAlign: 'center',
                  background: '#fff',
                  boxShadow: '6px 6px 0px #000'
                }}
              >
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, marginBottom: 12 }}>
                  NO STORIES CREATED YET
                </h2>
                <p style={{ fontWeight: 700, marginBottom: 20 }}>
                  Restore sample universe presets or create your first story.
                </p>
                <button
                  type="button"
                  onClick={handleRestoreSamples}
                  className="primary-btn"
                  style={{ width: 'auto', padding: '12px 28px' }}
                >
                  🔄 Restore 4 Presets
                </button>
              </div>
            ) : (
              stories.map((element) => {
                const nodeCount = element.nodes ? element.nodes.length : 0;
                const statusClass = element.status === 'published' ? 'status-published' : 'status-draft';
                const statusText = element.status === 'published' ? 'PUBLISHED' : 'DRAFT';

                return (
                  <div key={element.id} className="story-card">
                    <div className="story-card-image">
                      <img
                        src={element.imageURL || element.coverImage || FALLBACK_IMG}
                        alt={element.title}
                        onError={(e) => {
                          e.currentTarget.src = FALLBACK_IMG;
                        }}
                      />
                    </div>
                    <div className="story-card-content">
                      <div style={{ display: 'flex', gap: 8, marginBottom: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                        <span className="badge-genre">{(element.genre || 'General').toUpperCase()}</span>
                        <span className={`badge-status ${statusClass}`}>{statusText}</span>
                      </div>
                      <h3>{element.title || 'Untitled Story'}</h3>
                      <div className="author-tag" style={{ marginBottom: 10 }}>
                        BY {(element.author || 'ADMIN').toUpperCase()}
                      </div>
                      <p className="story-description">{element.description || 'No description provided.'}</p>
                      <div className="stat-lockup-box">
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                          <rect x="3" y="3" width="7" height="7" />
                          <rect x="14" y="3" width="7" height="7" />
                          <rect x="14" y="14" width="7" height="7" />
                          <rect x="3" y="14" width="7" height="7" />
                        </svg>
                        <span>
                          <strong>{nodeCount}</strong> SCENES / NODES
                        </span>
                      </div>
                    </div>
                    <div className="story-actions" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, padding: 14 }}>
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={() => navigate(`/studio?id=${encodeURIComponent(element.id)}`)}
                      >
                        ✏️ Edit Graph
                      </button>
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={() => setAuditStory(element)}
                      >
                        🩺 Audit Graph
                      </button>
                      <button
                        type="button"
                        className="secondary-btn"
                        onClick={() => handleCloneStory(element.id)}
                      >
                        📋 Clone
                      </button>
                      <button
                        type="button"
                        className="danger-btn delete-btn"
                        onClick={() => handleDeleteStory(element.id)}
                      >
                        🗑️ Delete
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </section>
        </main>
      </div>

      <DiagnosticsModal story={auditStory} onClose={() => setAuditStory(null)} />

      <footer>Dynamic Story Engine &bull; AI/ML &amp; Discrete Graph Architecture Portal</footer>
    </div>
  );
}
