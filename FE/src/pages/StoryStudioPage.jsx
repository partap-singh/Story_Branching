import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dataService } from '../services/dataService';
import { aiEngine } from '../services/aiEngine';
import { graphStudio } from '../services/graphStudio';
import { BrandLogo, MarqueeStrip } from '../components/Navbar';
import GraphCanvas from '../components/GraphCanvas';
import DiagnosticsModal from '../components/DiagnosticsModal';
import { NodeModal, ChoiceModal, AITreeModal } from '../components/StudioModals';

const COVER_PRESETS = {
  adventure: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=1000&q=80',
  cyberpunk: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=1000&q=80',
  'sci-fi': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1000&q=80',
  mystery: 'https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&w=1000&q=80',
  fantasy: 'https://images.unsplash.com/photo-1514539079130-25950c84af65?auto=format&fit=crop&w=1000&q=80',
  horror: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?auto=format&fit=crop&w=1000&q=80'
};

export default function StoryStudioPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryId = searchParams.get('id');

  const [currentStory, setCurrentStory] = useState(null);
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('');
  const [status, setStatus] = useState('draft');
  const [description, setDescription] = useState('');
  const [imageURL, setImageURL] = useState('');

  const [activeView, setActiveView] = useState('cards');
  const [isSaving, setIsSaving] = useState(false);

  const [nodeModalOpen, setNodeModalOpen] = useState(false);
  const [editingNode, setEditingNode] = useState(null);

  const [choiceModalState, setChoiceModalState] = useState({ open: false, fromNode: null, choice: null });
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      if (queryId) {
        const story = await dataService.getStoryById(queryId);
        if (active && story) {
          setCurrentStory(story);
          setTitle(story.title || '');
          setGenre(story.genre || '');
          setStatus(story.status || 'draft');
          setDescription(story.description || '');
          setImageURL(story.imageURL || story.coverImage || '');
          localStorage.setItem('currentStory', JSON.stringify(story));
          return;
        }
      }
      if (active) {
        localStorage.removeItem('currentStory');
        setCurrentStory(null);
        setTitle('');
        setGenre('');
        setStatus('draft');
        setDescription('');
        setImageURL('');
      }
    })();
    return () => {
      active = false;
    };
  }, [queryId]);

  const audit = useMemo(() => (currentStory ? graphStudio.analyzeGraph(currentStory) : null), [currentStory]);

  const saveMetadata = async (overrideStatus = null) => {
    if (isSaving) return null;
    const trimmedTitle = title.trim();
    const trimmedImg = imageURL.trim();

    if (!trimmedTitle) {
      alert('Please enter a Story Title.');
      return null;
    }
    if (!trimmedImg) {
      alert('Cover Image URL is required! Please select a quick preset or paste an image link.');
      return null;
    }

    const nextStatus = overrideStatus || status || 'draft';
    if (overrideStatus) setStatus(overrideStatus);

    setIsSaving(true);
    try {
      const storyObject = {
        id: currentStory?.id || `story_${Date.now()}`,
        title: trimmedTitle,
        author: currentStory?.author || user?.name || 'Explorer',
        authorId: currentStory?.authorId || user?.id || user?.email || 'usr_admin_1',
        genre: genre || 'adventure',
        status: nextStatus,
        description: description.trim() || 'An interactive branching narrative adventure.',
        imageURL: trimmedImg,
        nodes: currentStory?.nodes || [],
        startNodeId: currentStory?.startNodeId || null
      };

      const saved = await dataService.saveStory(storyObject);
      setCurrentStory(saved);
      if (!queryId || queryId !== saved.id) {
        navigate(`/studio?id=${encodeURIComponent(saved.id)}`, { replace: true });
      }
      return saved;
    } finally {
      setIsSaving(false);
    }
  };

  const handleMetadataSubmit = async (e) => {
    e.preventDefault();
    const saved = await saveMetadata();
    if (saved) {
      alert('Story metadata saved successfully!');
    }
  };

  const handleQuickSaveStatus = async (newStatus) => {
    if (!currentStory) {
      const saved = await saveMetadata(newStatus);
      if (saved) alert(`Story successfully saved as: ${newStatus.toUpperCase()}`);
      return;
    }
    const updated = { ...currentStory, status: newStatus };
    setStatus(newStatus);
    const saved = await dataService.saveStory(updated);
    setCurrentStory(saved);
    alert(`Story successfully saved as: ${newStatus.toUpperCase()}`);
  };

  const persistStoryGraph = async (updatedStory) => {
    const saved = await dataService.saveStory(updatedStory);
    setCurrentStory(saved);
  };

  const handleSaveNode = async (nodeData) => {
    let baseStory = currentStory;
    if (!baseStory) {
      baseStory = await saveMetadata();
      if (!baseStory) return;
    }

    const existingNodes = Array.isArray(baseStory.nodes) ? [...baseStory.nodes] : [];
    let nextStartNodeId = baseStory.startNodeId;

    if (nodeData.id) {
      const idx = existingNodes.findIndex((n) => n.id === nodeData.id);
      if (idx >= 0) {
        const prev = existingNodes[idx];
        existingNodes[idx] = {
          ...prev,
          title: nodeData.title,
          text: nodeData.text,
          location: nodeData.location,
          characters: nodeData.characters,
          isEnding: nodeData.isEnding,
          endingType: nodeData.endingType,
          choices: nodeData.isEnding ? [] : prev.choices || []
        };
      }
    } else {
      const newNodeId = `node_${Date.now()}`;
      existingNodes.push({
        id: newNodeId,
        title: nodeData.title,
        text: nodeData.text,
        location: nodeData.location,
        characters: nodeData.characters,
        isEnding: nodeData.isEnding,
        endingType: nodeData.endingType,
        choices: []
      });
      if (!nextStartNodeId || existingNodes.length === 1) {
        nextStartNodeId = newNodeId;
      }
    }

    await persistStoryGraph({ ...baseStory, nodes: existingNodes, startNodeId: nextStartNodeId });
    setNodeModalOpen(false);
    setEditingNode(null);
  };

  const handleSetAsStart = async (nodeId) => {
    if (!currentStory) return;
    await persistStoryGraph({ ...currentStory, startNodeId: nodeId });
    alert('Starting scene updated!');
  };

  const handleDeleteNode = async (nodeId) => {
    if (
      !window.confirm(
        'Delete this scene node? All outgoing choices and incoming branches pointing to this node will also be cleaned up.'
      )
    ) {
      return;
    }
    if (!currentStory) return;

    const remaining = (currentStory.nodes || [])
      .filter((n) => n.id !== nodeId)
      .map((n) => ({
        ...n,
        choices: (n.choices || []).filter((c) => c.targetNodeId !== nodeId)
      }));

    const nextStart =
      currentStory.startNodeId === nodeId
        ? remaining.length > 0
          ? remaining[0].id
          : null
        : currentStory.startNodeId;

    await persistStoryGraph({ ...currentStory, nodes: remaining, startNodeId: nextStart });
  };

  const openAddChoice = (fromNode) => {
    if (!currentStory || !currentStory.nodes) {
      alert('Please save Story Metadata first before adding choices!');
      return;
    }
    const others = currentStory.nodes.filter((n) => n.id !== fromNode.id);
    if (others.length === 0) {
      alert(
        "You need at least 2 scene nodes before you can add choices.\n\nClick '+ Add Scene Node' to create a destination scene first, then come back to add choices."
      );
      return;
    }
    setChoiceModalState({ open: true, fromNode, choice: null });
  };

  const handleSaveChoice = async ({ fromNodeId, choiceId, text, targetNodeId }) => {
    if (!currentStory) return;
    const nextNodes = currentStory.nodes.map((n) => {
      if (n.id !== fromNodeId) return n;
      const choices = Array.isArray(n.choices) ? [...n.choices] : [];
      if (choiceId) {
        return {
          ...n,
          choices: choices.map((c) => (c.id === choiceId ? { ...c, text, targetNodeId } : c))
        };
      }
      return {
        ...n,
        choices: [...choices, { id: `choice_${Date.now()}`, text, targetNodeId }]
      };
    });

    await persistStoryGraph({ ...currentStory, nodes: nextNodes });
    setChoiceModalState({ open: false, fromNode: null, choice: null });
  };

  const handleDeleteChoice = async (fromNodeId, choiceId) => {
    if (!currentStory) return;
    const nextNodes = currentStory.nodes.map((n) => {
      if (n.id !== fromNodeId) return n;
      return {
        ...n,
        choices: (n.choices || []).filter((c) => c.id !== choiceId)
      };
    });
    await persistStoryGraph({ ...currentStory, nodes: nextNodes });
  };

  const handleAISynthesis = async ({ title: aiTitle, genre: aiGenre }) => {
    const synthesized = await aiEngine.autoSynthesizeStoryTree({ title: aiTitle, genre: aiGenre });
    synthesized.author = user?.name || 'Explorer';
    synthesized.authorId = user?.id || user?.email || 'usr_admin_1';
    synthesized.id = currentStory?.id || `story_${Date.now()}`;

    const saved = await dataService.saveStory(synthesized);
    setCurrentStory(saved);
    setTitle(saved.title);
    setGenre(saved.genre);
    setStatus(saved.status || 'published');
    setDescription(saved.description);
    setImageURL(saved.imageURL);

    navigate(`/studio?id=${encodeURIComponent(saved.id)}`, { replace: true });
    setAiModalOpen(false);
    alert('Complete branching story tree synthesized successfully!');
  };

  const nodes = currentStory?.nodes || [];

  return (
    <div className="studio-page">
      <MarqueeStrip text="✏️ STORY & GRAPH STUDIO • TOPOLOGICAL DAG BUILDER • AI SCENE CO-PILOT • MULTI-ENDING SYNTHESIZER •" />

      <header className="navbar">
        <BrandLogo label="STORY ENGINE STUDIO" to="/" />
        <ul className="nav-links">
          <li>
            <Link to="/stories" className="nav-pill">
              &larr; Story Library
            </Link>
          </li>
          {user?.role === 'Admin' && (
            <li>
              <Link to="/admin" className="nav-pill">
                Admin Dashboard
              </Link>
            </li>
          )}
        </ul>
      </header>

      <div className="admin-container">
        <main>
          <div className="editor-header">
            <div>
              <h2>{currentStory ? `EDIT STORY: ${currentStory.title.toUpperCase()}` : 'CREATE & EDIT STORY'}</h2>
              <p style={{ fontWeight: 700, color: 'var(--color-carbon)' }}>
                Define narrative vertices (scenes) and directed choices (edges) with topological graph validation.
              </p>
            </div>
            <div className="header-actions">
              <button type="button" className="ai-copilot-pill" onClick={() => setAiModalOpen(true)}>
                🤖 AI Story Synthesizer
              </button>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => {
                  if (!currentStory || nodes.length === 0) {
                    alert('Add at least one scene node before auditing the story graph.');
                    return;
                  }
                  setAuditOpen(true);
                }}
              >
                🩺 Audit Graph
              </button>
              <button type="button" className="secondary-btn" onClick={() => handleQuickSaveStatus('draft')}>
                Save Draft
              </button>
              <button type="button" className="primary-btn" onClick={() => handleQuickSaveStatus('published')}>
                Publish Story
              </button>
            </div>
          </div>

          <section className="editor-card">
            <h3 style={{ marginBottom: 20, fontSize: 24 }}>STORY METADATA</h3>
            <form onSubmit={handleMetadataSubmit}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16 }}>
                <div className="form-group">
                  <label htmlFor="story">STORY TITLE *</label>
                  <input
                    id="story"
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. The Quantum Paradox"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="genre">GENRE *</label>
                  <select
                    id="genre"
                    value={genre}
                    onChange={(e) => {
                      const val = e.target.value;
                      setGenre(val);
                      if (!imageURL.trim() && COVER_PRESETS[val]) {
                        setImageURL(COVER_PRESETS[val]);
                      }
                    }}
                    required
                  >
                    <option value="">Select Genre</option>
                    <option value="adventure">Adventure</option>
                    <option value="cyberpunk">Cyberpunk</option>
                    <option value="sci-fi">Sci-Fi</option>
                    <option value="fantasy">Fantasy</option>
                    <option value="mystery">Mystery</option>
                    <option value="horror">Horror</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="status">PUBLICATION STATUS</label>
                  <select id="status" value={status} onChange={(e) => setStatus(e.target.value)}>
                    <option value="draft">Draft (Private in Studio)</option>
                    <option value="published">Published (Available in Reader Library)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="storyDescr">STORY DESCRIPTION *</label>
                <textarea
                  id="storyDescr"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Brief synopsis of the interactive adventure..."
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="image">
                  COVER IMAGE URL *{' '}
                  <span style={{ fontSize: 11, color: '#555' }}>(Required - Pick a preset or paste link)</span>
                </label>
                <input
                  id="image"
                  type="url"
                  value={imageURL}
                  onChange={(e) => setImageURL(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  required
                />

                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginTop: 8 }}>
                  <span style={{ fontWeight: 800, fontSize: 12, color: '#333' }}>✨ Quick Presets:</span>
                  {[
                    ['adventure', '🏰 Adventure', '#ffd731'],
                    ['cyberpunk', '🌃 Cyberpunk', '#c084fc'],
                    ['sci-fi', '🚀 Sci-Fi', '#38bdf8'],
                    ['mystery', '🔍 Mystery', '#fb923c'],
                    ['fantasy', '🧙 Fantasy', '#a78bfa'],
                    ['horror', '🎃 Horror', '#f87171']
                  ].map(([gKey, gLabel, bg]) => (
                    <button
                      key={gKey}
                      type="button"
                      className="nav-pill"
                      style={{ fontSize: 11, padding: '4px 12px', background: bg }}
                      onClick={() => setImageURL(COVER_PRESETS[gKey])}
                    >
                      {gLabel}
                    </button>
                  ))}
                </div>

                {imageURL.trim() && (
                  <div style={{ marginTop: 14 }}>
                    <div style={{ fontWeight: 800, fontSize: 12, marginBottom: 6 }}>🖼️ COVER PREVIEW:</div>
                    <img
                      src={imageURL}
                      alt="Cover Preview"
                      style={{
                        width: '100%',
                        maxWidth: 380,
                        height: 180,
                        objectFit: 'cover',
                        border: '3px solid #000',
                        borderRadius: 16,
                        boxShadow: '3px 3px 0 #000'
                      }}
                      onError={(e) => {
                        e.currentTarget.src = COVER_PRESETS.adventure;
                      }}
                    />
                  </div>
                )}
              </div>

              <div className="form-actions" style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                <button type="submit" disabled={isSaving} className="primary-btn">
                  {isSaving ? 'Saving...' : 'Save Story Metadata'}
                </button>
              </div>
            </form>
          </section>

          <section className="nodes-section">
            <div className="nodes-header">
              <div>
                <h2 style={{ fontSize: 28, marginBottom: 4 }}>SCENE GRAPH &amp; DIRECTED EDGES</h2>
                <p style={{ fontWeight: 700, color: '#475569', fontSize: 14 }}>
                  Each vertex represents a story scene; directed edges connect reader choices to next scenes.
                </p>
              </div>
              <div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingNode(null);
                    setNodeModalOpen(true);
                  }}
                  className="primary-btn"
                  style={{ padding: '12px 24px', fontSize: 14 }}
                >
                  + Add Scene Node
                </button>
              </div>
            </div>

            <div className="view-switcher-bar">
              <button
                type="button"
                className={`tab-btn${activeView === 'cards' ? ' active' : ''}`}
                onClick={() => setActiveView('cards')}
              >
                📋 Scene Cards View
              </button>
              <button
                type="button"
                className={`tab-btn${activeView === 'canvas' ? ' active' : ''}`}
                onClick={() => setActiveView('canvas')}
              >
                🌐 Interactive Visual Graph Canvas
              </button>
            </div>

            {activeView === 'cards' ? (
              <div className="nodes-container">
                {nodes.length === 0 ? (
                  <div
                    style={{
                      border: '3px dashed #000',
                      borderRadius: 24,
                      padding: '48px 24px',
                      textAlign: 'center',
                      background: '#ffffff',
                      boxShadow: '4px 4px 0px #000'
                    }}
                  >
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 10 }}>
                      NO SCENE NODES CREATED
                    </h3>
                    <p style={{ fontWeight: 700, fontSize: 15, color: '#444' }}>
                      Save Story Metadata first, or click &ldquo;+ Add Scene Node&rdquo; / &ldquo;🤖 AI Story Synthesizer&rdquo; above.
                    </p>
                  </div>
                ) : (
                  <>
                    {audit && audit.unreachableNodeIds.length > 0 && (
                      <div
                        style={{
                          background: '#fee2e2',
                          border: '3px solid #ef4444',
                          borderRadius: 16,
                          padding: '14px 20px',
                          boxShadow: '3px 3px 0 #ef4444'
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 8,
                            fontWeight: 800,
                            color: '#b91c1c',
                            marginBottom: 4
                          }}
                        >
                          <span style={{ fontSize: 18 }}>⚠️</span>
                          <span>
                            ORPHAN NODE VALIDATION WARNING ({audit.unreachableNodeIds.length} Unreachable Scene(s)
                            Detected)
                          </span>
                        </div>
                        <p style={{ fontSize: 13, fontWeight: 700, color: '#7f1d1d', margin: 0 }}>
                          The following scenes cannot be reached from the Start Scene:{' '}
                          <strong>
                            {audit.unreachableNodeIds
                              .map((id) => {
                                const n = nodes.find((item) => item.id === id);
                                return n ? n.title : id;
                              })
                              .join(', ')}
                          </strong>
                          . Add a choice pointing to them or set one as the Start Scene to resolve orphan status.
                        </p>
                      </div>
                    )}

                    {audit && (
                      <div
                        style={{
                          background: '#ffffff',
                          border: '2px solid #000',
                          borderRadius: 16,
                          padding: '14px 20px',
                          boxShadow: '3px 3px 0px #000',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: 10
                        }}
                      >
                        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                          <span className="nav-pill" style={{ fontSize: 12, padding: '4px 12px', background: '#dceeff' }}>
                            VERTICES: {audit.metrics.nodeCount}
                          </span>
                          <span className="nav-pill" style={{ fontSize: 12, padding: '4px 12px', background: '#ffd731' }}>
                            EDGES: {audit.metrics.edgeCount}
                          </span>
                          <span
                            className="nav-pill"
                            style={{
                              fontSize: 12,
                              padding: '4px 12px',
                              background:
                                audit.isValid && audit.unreachableNodeIds.length === 0 ? '#34d399' : '#f87171'
                            }}
                          >
                            {audit.isValid && audit.unreachableNodeIds.length === 0
                              ? '✅ NO ORPHAN NODES'
                              : '⚠️ ORPHAN / TOPOLOGY WARNINGS'}
                          </span>
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 800, color: '#555' }}>
                          REACHABILITY: {audit.metrics.reachabilityScore}
                        </span>
                      </div>
                    )}

                    <div className="nodes-grid">
                      {nodes.map((node, index) => {
                        const isStart = currentStory.startNodeId === node.id || (index === 0 && !currentStory.startNodeId);
                        const isOrphan = Boolean(audit?.unreachableNodeIds?.includes(node.id) && !isStart);

                        return (
                          <div
                            key={node.id}
                            className="node-card"
                            style={{
                              background: '#fff',
                              border: isOrphan ? '3px solid #ef4444' : '3px solid #000',
                              borderRadius: 20,
                              padding: 22,
                              boxShadow: '5px 5px 0px #000'
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: 12,
                                flexWrap: 'wrap',
                                gap: 6
                              }}
                            >
                              <span style={{ fontWeight: 900, fontSize: 13, color: 'var(--color-voltage-violet)' }}>
                                SCENE #{index + 1}
                              </span>
                              <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
                                {isStart ? (
                                  <span
                                    style={{
                                      background: 'var(--color-sunburst, #facc15)',
                                      color: '#000',
                                      border: '2px solid #000',
                                      borderRadius: 100,
                                      padding: '2px 10px',
                                      fontSize: 11,
                                      fontWeight: 800
                                    }}
                                  >
                                    ⭐ START SCENE
                                  </span>
                                ) : (
                                  <button
                                    type="button"
                                    className="nav-pill"
                                    style={{ fontSize: 11, padding: '2px 10px' }}
                                    onClick={() => handleSetAsStart(node.id)}
                                  >
                                    Set as Start
                                  </button>
                                )}

                                {isOrphan && (
                                  <span
                                    style={{
                                      background: '#f87171',
                                      color: '#fff',
                                      border: '2px solid #000',
                                      borderRadius: 100,
                                      padding: '2px 10px',
                                      fontSize: 11,
                                      fontWeight: 800
                                    }}
                                  >
                                    ⚠️ ORPHAN NODE
                                  </span>
                                )}

                                {node.isEnding && (
                                  <span
                                    style={{
                                      background: '#34d399',
                                      color: '#000',
                                      border: '2px solid #000',
                                      borderRadius: 100,
                                      padding: '2px 10px',
                                      fontSize: 11,
                                      fontWeight: 800
                                    }}
                                  >
                                    🏁 ENDING ({(node.endingType || 'GOOD').toUpperCase()})
                                  </span>
                                )}
                              </div>
                            </div>

                            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 20, marginBottom: 8 }}>
                              {node.title}
                            </h3>
                            <p
                              style={{
                                fontSize: 14,
                                lineHeight: 1.5,
                                fontWeight: 600,
                                color: '#333',
                                marginBottom: 16,
                                maxHeight: 80,
                                overflowY: 'auto'
                              }}
                            >
                              {node.text}
                            </p>

                            <div
                              style={{
                                background: 'var(--color-sky-wash, #f8fafc)',
                                border: '2px solid #000',
                                borderRadius: 14,
                                padding: 12,
                                marginBottom: 16
                              }}
                            >
                              <div
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  alignItems: 'center',
                                  marginBottom: 8
                                }}
                              >
                                <span style={{ fontWeight: 800, fontSize: 12, textTransform: 'uppercase' }}>
                                  Directed Choices ({node.choices ? node.choices.length : 0})
                                </span>
                                {!node.isEnding && (
                                  <button
                                    type="button"
                                    className="nav-pill"
                                    style={{ fontSize: 11, padding: '3px 10px', background: '#fff' }}
                                    onClick={() => openAddChoice(node)}
                                  >
                                    + Add Choice
                                  </button>
                                )}
                              </div>

                              {node.choices && node.choices.length > 0 ? (
                                node.choices.map((c) => {
                                  const target = nodes.find((item) => item.id === c.targetNodeId);
                                  return (
                                    <div
                                      key={c.id}
                                      style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                        alignItems: 'center',
                                        background: '#fff',
                                        border: '2px solid #000',
                                        borderRadius: 12,
                                        padding: '8px 12px',
                                        marginBottom: 6,
                                        boxShadow: '2px 2px 0px #000',
                                        gap: 8
                                      }}
                                    >
                                      <span style={{ fontSize: 13, fontWeight: 700 }}>
                                        👉 &ldquo;{c.text}&rdquo; &rarr;{' '}
                                        {target ? (
                                          <strong>{target.title}</strong>
                                        ) : (
                                          <span style={{ color: 'red' }}>⚠️ Broken Link</span>
                                        )}
                                      </span>
                                      <div style={{ display: 'flex', gap: 4 }}>
                                        <button
                                          type="button"
                                          className="nav-pill"
                                          style={{ fontSize: 10, padding: '2px 6px' }}
                                          onClick={() => setChoiceModalState({ open: true, fromNode: node, choice: c })}
                                        >
                                          ✏️
                                        </button>
                                        <button
                                          type="button"
                                          className="nav-pill"
                                          style={{ fontSize: 10, padding: '2px 6px', background: '#f87171' }}
                                          onClick={() => handleDeleteChoice(node.id, c.id)}
                                        >
                                          🗑️
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })
                              ) : (
                                <p style={{ fontSize: 12, fontStyle: 'italic', color: '#666', fontWeight: 700 }}>
                                  No outgoing choices connected.
                                </p>
                              )}
                            </div>

                            <div
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                borderTop: '2px solid #eee',
                                paddingTop: 12
                              }}
                            >
                              <button
                                type="button"
                                className="nav-pill"
                                style={{ fontSize: 12, padding: '6px 14px', background: 'var(--color-sunburst)' }}
                                onClick={() => {
                                  setEditingNode(node);
                                  setNodeModalOpen(true);
                                }}
                              >
                                ✏️ Edit Scene
                              </button>
                              <button
                                type="button"
                                className="nav-pill"
                                style={{ fontSize: 12, padding: '6px 14px', background: '#f87171', color: '#000' }}
                                onClick={() => handleDeleteNode(node.id)}
                              >
                                🗑️ Delete
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}
              </div>
            ) : (
              <div className="graph-canvas-box">
                <GraphCanvas
                  story={currentStory}
                  width={1000}
                  height={520}
                  onNodeSelect={(node) => {
                    setEditingNode(node);
                    setNodeModalOpen(true);
                  }}
                />
              </div>
            )}
          </section>
        </main>
      </div>

      <NodeModal
        open={nodeModalOpen}
        initialNode={editingNode}
        onSave={handleSaveNode}
        onClose={() => {
          setNodeModalOpen(false);
          setEditingNode(null);
        }}
      />

      <ChoiceModal
        open={choiceModalState.open}
        fromNode={choiceModalState.fromNode}
        otherNodes={
          choiceModalState.fromNode
            ? nodes.filter((n) => n.id !== choiceModalState.fromNode.id)
            : []
        }
        initialChoice={choiceModalState.choice}
        onSave={handleSaveChoice}
        onClose={() => setChoiceModalState({ open: false, fromNode: null, choice: null })}
      />

      <AITreeModal
        open={aiModalOpen}
        onSynthesize={handleAISynthesis}
        onClose={() => setAiModalOpen(false)}
      />

      <DiagnosticsModal story={auditOpen ? currentStory : null} onClose={() => setAuditOpen(false)} />

      <footer style={{ marginTop: 60 }}>Dynamic Story Engine &bull; MongoDB Atlas + Express.js Backend</footer>
    </div>
  );
}
