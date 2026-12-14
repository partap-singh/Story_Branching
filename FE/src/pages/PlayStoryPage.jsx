import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { dataService } from '../services/dataService';
import { aiEngine } from '../services/aiEngine';
import { audioEngine } from '../services/audioEngine';
import { BrandLogo, MarqueeStrip, ProfileMenu } from '../components/Navbar';
import { MinimapModal, CheckpointsModal, JourneyModal } from '../components/PlayerModals';

const RETREAT_COST = 10;
const COMPLETION_XP = 25;

export default function PlayStoryPage() {
  const { user, updateUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { id: paramId } = useParams();

  const storyId = paramId || searchParams.get('id');
  const userId = user ? user.id || user.name : 'guest';

  const [activeStory, setActiveStory] = useState(null);
  const [currentNode, setCurrentNode] = useState(null);
  const [traversalPath, setTraversalPath] = useState([]);
  const [storySession, setStorySession] = useState(null);
  const [loading, setLoading] = useState(true);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isSoundscapePlaying, setIsSoundscapePlaying] = useState(false);

  const [minimapOpen, setMinimapOpen] = useState(false);
  const [checkpointsOpen, setCheckpointsOpen] = useState(false);
  const [journeyOpen, setJourneyOpen] = useState(false);
  const [saveSlots, setSaveSlots] = useState([null, null, null]);

  const [endRating, setEndRating] = useState(5);
  const [endComment, setEndComment] = useState('');

  useEffect(() => {
    if (!storyId) {
      navigate('/stories', { replace: true });
      return undefined;
    }

    let active = true;
    (async () => {
      setLoading(true);
      try {
        const story = await dataService.getStoryById(storyId);
        if (!active) return;

        if (!story || !story.nodes || story.nodes.length === 0) {
          alert('Story could not be loaded or contains no scenes.');
          navigate('/stories', { replace: true });
          return;
        }

        const startingNode = story.nodes.find((n) => n.id === story.startNodeId) || story.nodes[0];
        const savedSession = dataService.getLocalSession(userId, storyId);

        if (savedSession && savedSession.currentNodeId) {
          const foundNode = story.nodes.find((n) => n.id === savedSession.currentNodeId);
          if (foundNode) {
            setActiveStory(story);
            setStorySession(savedSession);
            setCurrentNode(foundNode);
            setTraversalPath(
              savedSession.traversalPath || [{ nodeId: foundNode.id, title: foundNode.title, choiceText: null }]
            );
            setLoading(false);
            return;
          }
        }

        const initPath = [{ nodeId: startingNode.id, title: startingNode.title, choiceText: null }];
        const newSession = {
          userId,
          storyId,
          currentNodeId: startingNode.id,
          traversalPath: initPath,
          visitedNodeIds: [startingNode.id],
          freeRetreatUsed: Boolean(user?.usedFreeRetreatStories?.includes(storyId)),
          xp: user ? user.xp : 100,
          alreadyClaimed: false,
          ended: startingNode.isEnding || false,
          endingType: startingNode.isEnding ? startingNode.endingType : null
        };

        dataService.saveLocalSession(userId, storyId, newSession);
        setActiveStory(story);
        setCurrentNode(startingNode);
        setTraversalPath(initPath);
        setStorySession(newSession);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
      audioEngine.stopSpeech();
      audioEngine.stopSoundscape();
    };
  }, [storyId]);

  const analysis = useMemo(
    () => (currentNode ? aiEngine.analyzeScene(currentNode.text) : aiEngine.getDefaultAtmosphere()),
    [currentNode]
  );

  useEffect(() => {
    if (currentNode && currentNode.isEnding) {
      audioEngine.playVictory();
    }
  }, [currentNode]);

  const persistSession = (nextNode, nextPath, nextSession) => {
    setCurrentNode(nextNode);
    setTraversalPath(nextPath);
    setStorySession(nextSession);
    dataService.saveLocalSession(userId, storyId, nextSession);
    audioEngine.stopSpeech();
    setIsSpeaking(false);
  };

  const handleSelectChoice = (targetNodeId, choiceText) => {
    audioEngine.playClick();
    const nextNode = activeStory.nodes.find((n) => n.id === targetNodeId);
    if (!nextNode) {
      alert('Target scene node not found.');
      return;
    }

    const nextPath = [...traversalPath, { nodeId: nextNode.id, title: nextNode.title, choiceText }];
    const visitedIds = Array.isArray(storySession?.visitedNodeIds) ? [...storySession.visitedNodeIds] : [];
    if (!visitedIds.includes(nextNode.id)) visitedIds.push(nextNode.id);

    const nextSession = {
      ...storySession,
      currentNodeId: nextNode.id,
      traversalPath: nextPath,
      visitedNodeIds: visitedIds,
      ended: Boolean(nextNode.isEnding),
      endingType: nextNode.isEnding ? nextNode.endingType : null
    };

    if (nextNode.isEnding && user) {
      const completed = Array.isArray(user.completedStories) ? user.completedStories : [];
      if (!completed.includes(storyId)) {
        updateUser((prev) => ({
          ...prev,
          completedStories: [...(prev.completedStories || []), storyId],
          xp: (prev.xp ?? 100) + COMPLETION_XP
        }));
        showToast('STORY COMPLETED!', `You earned +${COMPLETION_XP} XP bonus! ⭐`, '🏆');
      }
    }

    persistSession(nextNode, nextPath, nextSession);
  };

  const handleRetreat = () => {
    if (!currentNode || traversalPath.length <= 1) return;

    const activeXp = user?.xp ?? 100;
    const freeAlreadyUsed =
      user?.usedFreeRetreatStories?.includes(storyId) || Boolean(storySession?.freeRetreatUsed);

    let nextSession = { ...storySession };

    if (!freeAlreadyUsed) {
      updateUser((prev) => ({
        ...prev,
        usedFreeRetreatStories: [...(prev.usedFreeRetreatStories || []), storyId]
      }));
      nextSession.freeRetreatUsed = true;
      showToast('FREE RETREAT TOKEN USED!', 'You rewound 1 scene back safely! ⏪', '⚡');
    } else {
      if (activeXp < RETREAT_COST) {
        audioEngine.playWarning();
        showToast('INSUFFICIENT XP', 'Not enough XP to time-warp retreat.', '⚠️');
        return;
      }
      const nextXp = activeXp - RETREAT_COST;
      updateUser((prev) => ({ ...prev, xp: nextXp }));
      nextSession.xp = nextXp;
      showToast('TIME-WARP REWIND!', `Rewound 1 scene back! -${RETREAT_COST} XP. ⭐`, '⏪');
    }

    audioEngine.playRewind();
    const nextPath = traversalPath.slice(0, -1);
    const prevStep = nextPath[nextPath.length - 1];
    const prevNode = activeStory.nodes.find((n) => n.id === prevStep.nodeId);
    if (!prevNode) return;

    nextSession.currentNodeId = prevNode.id;
    nextSession.traversalPath = nextPath;
    nextSession.ended = Boolean(prevNode.isEnding);

    persistSession(prevNode, nextPath, nextSession);
  };

  const handleRestart = () => {
    const startingNode = activeStory.nodes.find((n) => n.id === activeStory.startNodeId) || activeStory.nodes[0];
    const initPath = [{ nodeId: startingNode.id, title: startingNode.title, choiceText: null }];
    const nextSession = {
      ...storySession,
      currentNodeId: startingNode.id,
      traversalPath: initPath,
      ended: false
    };
    setEndComment('');
    setEndRating(5);
    persistSession(startingNode, initPath, nextSession);
  };

  const handleToggleNarrator = () => {
    const playing = audioEngine.toggleSpeech(currentNode ? currentNode.text : '', () => {
      setIsSpeaking(false);
    });
    setIsSpeaking(playing);
  };

  const handleToggleSoundscape = () => {
    const preset = analysis?.atmosphere?.audioPreset || 'mystery';
    const playing = audioEngine.toggleSoundscape(preset);
    setIsSoundscapePlaying(playing);
  };

  const handleOpenCheckpoints = () => {
    setSaveSlots(dataService.getSaveSlots(userId, storyId));
    setCheckpointsOpen(true);
  };

  const handleSaveSlot = (idx) => {
    const updated = dataService.saveSlot(userId, storyId, idx, {
      nodeId: currentNode.id,
      nodeTitle: currentNode.title,
      traversalPath,
      xp: user ? user.xp : 100
    });
    setSaveSlots(updated);
    showToast('CHECKPOINT SAVED!', `Progress saved to Slot #${idx + 1}`, '💾');
  };

  const handleRestoreSlot = (idx) => {
    const slots = dataService.getSaveSlots(userId, storyId);
    const slot = slots[idx];
    if (!slot) return;

    const target = activeStory.nodes.find((n) => n.id === slot.nodeId);
    if (!target) return;

    const nextPath = slot.traversalPath || [{ nodeId: target.id, title: target.title, choiceText: null }];
    const nextSession = {
      ...storySession,
      currentNodeId: target.id,
      traversalPath: nextPath,
      ended: Boolean(target.isEnding)
    };
    persistSession(target, nextPath, nextSession);
    setCheckpointsOpen(false);
    showToast('TIMELINE RESTORED!', `Restored checkpoint from Slot #${idx + 1}`, '⏳');
  };

  const handleEndReviewSubmit = async (e) => {
    e.preventDefault();
    const trimmed = endComment.trim();
    if (!trimmed) {
      alert('Please write a quick comment for the story author!');
      return;
    }

    await dataService.saveReview({
      storyId: activeStory.id,
      userId: user ? user.id || user.name : 'guest',
      userName: user ? user.name : 'Explorer',
      rating: endRating,
      comment: trimmed
    });
    showToast('REVIEW SUBMITTED!', 'Your review and rating were saved! ⭐', '🎉');
    setEndComment('');
  };

  const journeyChronicleText = useMemo(() => {
    if (!activeStory || !currentNode) return '';
    const dateStr = new Date().toLocaleDateString();
    let txt = `=====================================================\nSTORY JOURNEY CHRONICLE: ${activeStory.title.toUpperCase()}\nDate: ${dateStr} | Explorer: ${
      user ? user.name : 'Guest Explorer'
    }\nGenre: ${(activeStory.genre || 'Adventure').toUpperCase()} | Ending: ${(
      currentNode.endingType || 'GOOD'
    ).toUpperCase()}\n=====================================================\n\nNARRATIVE TRAVERSAL LOG (${
      traversalPath.length
    } Scenes Visited):\n\n`;

    traversalPath.forEach((p, i) => {
      txt += `[Step ${i + 1}] Scene: ${p.title}\n`;
      if (p.choiceText) {
        txt += `       Choice Selected: "${p.choiceText}"\n`;
      }
      txt += '\n';
    });

    txt += `=====================================================\nFinal Scene Conclusion:\n"${currentNode.text}"\n=====================================================`;
    return txt;
  }, [activeStory, currentNode, traversalPath, user]);

  const handleCopyChronicle = () => {
    navigator.clipboard.writeText(journeyChronicleText);
    showToast('COPIED!', 'Story Journey Chronicle copied to clipboard.', '📋');
  };

  const handleDownloadChronicle = () => {
    const blob = new Blob([journeyChronicleText], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `Story_Journey_${(activeStory ? activeStory.title : 'Log').replace(/\s+/g, '_')}.txt`;
    a.click();
  };

  if (loading || !activeStory || !currentNode) {
    return (
      <div className="reader-page">
        <MarqueeStrip text="⚡ INTERACTIVE STORY ENGINE • REAL-TIME SENTIMENT ATMOSPHERE • DIRECTED GRAPH MINIMAP • TIME-WARP RETREAT •" />
        <div style={{ padding: 60, textAlign: 'center', fontWeight: 800 }}>Loading story world...</div>
      </div>
    );
  }

  const activeXp = user?.xp ?? 100;
  const decisions = Math.max(traversalPath.length - 1, 0);
  const pathLength = traversalPath.length;
  const activePathIds = traversalPath.map((p) => p.nodeId);
  const visitedIds = storySession?.visitedNodeIds || [];

  const isFreeUsed =
    Boolean(storySession?.freeRetreatUsed) || Boolean(user?.usedFreeRetreatStories?.includes(storyId));
  const retreatText = isFreeUsed
    ? `← TIME-WARP RETREAT (-${RETREAT_COST} XP)`
    : '← TIME-WARP RETREAT (FREE TOKEN)';

  const totalNodes = activeStory.nodes.length;
  const exploredNodes = new Set(traversalPath.map((p) => p.nodeId)).size;
  const coveragePercent = Math.round((exploredNodes / Math.max(1, totalNodes)) * 100);
  const endType = (currentNode.endingType || 'good').toLowerCase();
  const endingBg = endType === 'good' ? '#34d399' : endType === 'tragic' ? '#fb923c' : '#f87171';
  const endingEmoji = endType === 'good' ? '🏆' : endType === 'tragic' ? '🥀' : '💀';

  return (
    <div className="reader-page">
      <div
        id="atmosphereGlowOverlay"
        style={{
          background: `radial-gradient(circle at 50% 30%, ${analysis.atmosphere.glowColor} 0%, transparent 65%)`
        }}
      />

      <MarqueeStrip text="⚡ INTERACTIVE STORY ENGINE • REAL-TIME SENTIMENT ATMOSPHERE • DIRECTED GRAPH MINIMAP • TIME-WARP RETREAT •" />

      <header className="navbar" style={{ position: 'relative', zIndex: 10 }}>
        <BrandLogo label="STORY ENGINE" to="/" />
        <ul className="nav-links">
          <li>
            <Link to="/stories" className="nav-pill">
              ← Story Library
            </Link>
          </li>
          <li>
            <ProfileMenu />
          </li>
        </ul>
      </header>

      <main className="reader-container" style={{ position: 'relative', zIndex: 5 }}>
        <div className="reader-hud-bar">
          <div className="hud-btn-group">
            <button type="button" className="hud-btn" onClick={() => setMinimapOpen(true)}>
              🗺️ Story Graph Minimap
            </button>
            <button
              type="button"
              className={`hud-btn${isSpeaking ? ' active' : ''}`}
              onClick={handleToggleNarrator}
            >
              {isSpeaking ? '⏸️ Pause Narrator' : '🔊 AI Narrator (TTS)'}
            </button>
            <button
              type="button"
              className={`hud-btn${isSoundscapePlaying ? ' active' : ''}`}
              onClick={handleToggleSoundscape}
            >
              🎵 Soundscape: <span>{isSoundscapePlaying ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          <div className="hud-btn-group">
            <button type="button" className="hud-btn" onClick={handleOpenCheckpoints}>
              💾 Checkpoints
            </button>
            <span className="hud-btn" style={{ background: 'var(--color-yellow)', cursor: 'default' }}>
              ⭐ {activeXp} XP
            </span>
          </div>
        </div>

        {!currentNode.isEnding ? (
          <>
            <section>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 12,
                  flexWrap: 'wrap',
                  gap: 10
                }}
              >
                <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                  <span className="stat-pill-yellow">DECISIONS: {decisions}</span>
                  <span className="stat-pill-green">SCENE {pathLength} OF STORY</span>
                </div>
                <div className="emotion-badge-pill" style={{ borderColor: analysis.atmosphere.borderColor }}>
                  {analysis.emoji} {analysis.primaryEmotion.toUpperCase()} &bull; Flesch Readability:{' '}
                  {analysis.metrics.fleschScore}
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', marginBottom: 16 }}>
                {traversalPath.map((item, i) => (
                  <React.Fragment key={`${item.nodeId}_${i}`}>
                    <span
                      style={{
                        background: '#fff',
                        border: '2px solid #000',
                        borderRadius: 100,
                        padding: '3px 12px',
                        fontSize: 12,
                        fontWeight: 800,
                        boxShadow: '2px 2px 0 #000'
                      }}
                    >
                      {i + 1}. {item.title}
                    </span>
                    {i < traversalPath.length - 1 && <span style={{ fontWeight: 900 }}>→</span>}
                  </React.Fragment>
                ))}
              </div>
            </section>

            <section>
              <div
                className="story-card"
                style={{
                  border: '3px solid #000',
                  borderRadius: 24,
                  padding: 32,
                  boxShadow: '6px 6px 0px #000',
                  background: '#fff'
                }}
              >
                <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
                  <span className="stat-pill-yellow">
                    📍 {(currentNode.location || 'UNKNOWN REALM').toUpperCase()}
                  </span>
                  {currentNode.characters && currentNode.characters.length > 0 && (
                    <span className="stat-pill-yellow">
                      👥 PRESENT: {currentNode.characters.join(', ').toUpperCase()}
                    </span>
                  )}
                </div>

                <h1
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 32,
                    marginBottom: 18,
                    textTransform: 'uppercase'
                  }}
                >
                  {currentNode.title}
                </h1>

                <div
                  style={{
                    background: 'var(--color-sky)',
                    border: '2px solid #000',
                    borderRadius: 16,
                    padding: 22,
                    marginBottom: 24,
                    boxShadow: '3px 3px 0px #000'
                  }}
                >
                  <p style={{ fontSize: 16, lineHeight: 1.65, fontWeight: 600, margin: 0 }}>{currentNode.text}</p>
                </div>

                <h3 style={{ fontWeight: 800, fontSize: 14, textTransform: 'uppercase', marginBottom: 16 }}>
                  CHOOSE YOUR ACTION:
                </h3>

                <div>
                  {currentNode.choices && currentNode.choices.length > 0 ? (
                    currentNode.choices.map((choice) => {
                      const isVisited = visitedIds.includes(choice.targetNodeId);
                      return (
                        <button
                          key={choice.id}
                          type="button"
                          className="primary-btn choice-btn-slush"
                          style={isVisited ? { background: '#f0f0f0', opacity: 0.85 } : undefined}
                          onClick={() => handleSelectChoice(choice.targetNodeId, choice.text)}
                        >
                          <span>
                            {choice.text}
                            {isVisited && (
                              <span
                                style={{
                                  fontSize: 10,
                                  fontWeight: 900,
                                  background: '#000',
                                  color: '#fff',
                                  padding: '2px 8px',
                                  borderRadius: 100,
                                  marginLeft: 8
                                }}
                              >
                                VISITED
                              </span>
                            )}
                          </span>
                          <span style={{ fontSize: 18, fontWeight: 900 }}>→</span>
                        </button>
                      );
                    })
                  ) : (
                    <p style={{ fontStyle: 'italic', color: '#666', fontWeight: 700, textAlign: 'center', margin: '16px 0' }}>
                      No outgoing choices configured.
                    </p>
                  )}

                  {traversalPath.length > 1 && (
                    <div
                      style={{
                        marginTop: 24,
                        textAlign: 'center',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: 12,
                        flexWrap: 'wrap'
                      }}
                    >
                      <button
                        type="button"
                        className="primary-btn"
                        onClick={handleRetreat}
                        style={{ width: 'auto', background: 'var(--color-yellow)', padding: '10px 24px' }}
                      >
                        {retreatText}
                      </button>
                      <span style={{ fontWeight: 800, fontSize: 13 }}>⭐ XP: {activeXp}</span>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </>
        ) : (
          <section>
            <div
              className="story-card ending-card"
              style={{
                border: '3px solid #000',
                borderRadius: 24,
                padding: 32,
                boxShadow: '6px 6px 0px #000',
                background: '#fff'
              }}
            >
              <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <div
                  style={{
                    background: endingBg,
                    padding: '8px 22px',
                    borderRadius: 100,
                    border: '2px solid #000',
                    fontWeight: 800,
                    fontSize: 14,
                    textTransform: 'uppercase'
                  }}
                >
                  {endingEmoji} {endType.toUpperCase()} ENDING ACHIEVED
                </div>

                <h1
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 34,
                    margin: '18px 0 14px 0',
                    textTransform: 'uppercase'
                  }}
                >
                  {currentNode.title || 'THE END'}
                </h1>

                <div
                  style={{
                    background: 'var(--color-sky)',
                    border: '2px solid #000',
                    borderRadius: 16,
                    padding: 22,
                    width: '100%',
                    textAlign: 'left',
                    marginBottom: 20,
                    boxShadow: '3px 3px 0px #000'
                  }}
                >
                  <p style={{ fontSize: 16, lineHeight: 1.6, fontWeight: 600, margin: 0 }}>{currentNode.text}</p>
                </div>

                <div
                  style={{
                    background: 'var(--color-lavender)',
                    border: '2px solid #000',
                    borderRadius: 16,
                    padding: 20,
                    width: '100%',
                    marginBottom: 20,
                    boxShadow: '3px 3px 0px #000'
                  }}
                >
                  <h4
                    style={{
                      fontWeight: 800,
                      fontSize: 14,
                      textTransform: 'uppercase',
                      marginBottom: 12,
                      textAlign: 'center'
                    }}
                  >
                    Narrative Graph Traversal Path ({decisions} Decisions &bull; {coveragePercent}% Graph Explored):
                  </h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                    {traversalPath.map((item, index) => (
                      <React.Fragment key={`${item.nodeId}_${index}`}>
                        <span
                          style={{
                            background: '#fff',
                            border: '2px solid #000',
                            padding: '6px 14px',
                            borderRadius: 100,
                            fontWeight: 800,
                            fontSize: 13,
                            boxShadow: '2px 2px 0px #000'
                          }}
                        >
                          {index + 1}. {item.title}
                        </span>
                        {index < traversalPath.length - 1 && <span style={{ fontWeight: 900 }}>→</span>}
                      </React.Fragment>
                    ))}
                  </div>
                </div>

                <form
                  onSubmit={handleEndReviewSubmit}
                  style={{
                    background: '#ffffff',
                    border: '2px solid #000',
                    borderRadius: 16,
                    padding: 20,
                    width: '100%',
                    marginBottom: 20,
                    boxShadow: '3px 3px 0 #000',
                    textAlign: 'left'
                  }}
                >
                  <h4 style={{ fontFamily: 'var(--font-display)', fontSize: 15, marginBottom: 8 }}>
                    ⭐ RATE &amp; REVIEW YOUR EXPERIENCE
                  </h4>
                  <div className="star-rating-select" style={{ marginBottom: 8 }}>
                    {[1, 2, 3, 4, 5].map((star) => (
                      <span
                        key={star}
                        onClick={() => setEndRating(star)}
                        style={{ color: star <= endRating ? '#f59e0b' : '#ccc' }}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                  <textarea
                    rows={2}
                    value={endComment}
                    onChange={(e) => setEndComment(e.target.value)}
                    placeholder="Leave a review for this author's branching story..."
                    style={{
                      width: '100%',
                      border: '2px solid #000',
                      borderRadius: 10,
                      padding: '8px 12px',
                      fontFamily: 'var(--font-ui)',
                      fontWeight: 600,
                      fontSize: 13,
                      outline: 'none',
                      marginBottom: 8,
                      boxSizing: 'border-box'
                    }}
                  />
                  <div style={{ textAlign: 'right' }}>
                    <button type="submit" className="hud-btn" style={{ background: 'var(--color-yellow)' }}>
                      💬 Submit Review &amp; Rating
                    </button>
                  </div>
                </form>

                <div style={{ display: 'flex', gap: 12, width: '100%', marginBottom: 16, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="hud-btn"
                    onClick={() => setJourneyOpen(true)}
                    style={{ flex: 1, justifyContent: 'center', padding: 12 }}
                  >
                    📜 Export Journey Chronicle (TXT)
                  </button>
                </div>

                <div style={{ display: 'flex', gap: 16, width: '100%', flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className="primary-btn"
                    onClick={handleRestart}
                    style={{ flex: 1, background: 'var(--color-violet)', color: '#fff' }}
                  >
                    🔄 Explore Alternate Timeline
                  </button>
                  <button
                    type="button"
                    className="primary-btn"
                    onClick={() => navigate('/stories')}
                    style={{ flex: 1, background: '#fff', color: '#000' }}
                  >
                    📚 Return to Story Library
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>

      <MinimapModal
        open={minimapOpen}
        story={activeStory}
        activePathIds={activePathIds}
        onClose={() => setMinimapOpen(false)}
      />

      <CheckpointsModal
        open={checkpointsOpen}
        slots={saveSlots}
        onSaveSlot={handleSaveSlot}
        onRestoreSlot={handleRestoreSlot}
        onClose={() => setCheckpointsOpen(false)}
      />

      <JourneyModal
        open={journeyOpen}
        chronicle={journeyChronicleText}
        onCopy={handleCopyChronicle}
        onDownload={handleDownloadChronicle}
        onClose={() => setJourneyOpen(false)}
      />
    </div>
  );
}
