import React, { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { dataService } from '../services/dataService';
import { aiEngine } from '../services/aiEngine';
import { BrandLogo, MarqueeStrip, ProfileMenu } from '../components/Navbar';
import StoryDetailModal from '../components/StoryDetailModal';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80';

function getLevelInfo(xp = 100) {
  let level = 1;
  let levelName = 'Apprentice';
  let nextThreshold = 200;

  if (xp >= 500) {
    level = 5;
    levelName = 'Mythweaver';
    nextThreshold = 1000;
  } else if (xp >= 350) {
    level = 4;
    levelName = 'Fate Shaper';
    nextThreshold = 500;
  } else if (xp >= 200) {
    level = 3;
    levelName = 'Pathfinder';
    nextThreshold = 350;
  } else if (xp >= 100) {
    level = 2;
    levelName = 'Voyager';
    nextThreshold = 200;
  }

  return {
    level,
    levelName,
    nextThreshold,
    progressPct: Math.min(100, Math.round((xp / nextThreshold) * 100)),
    remaining: Math.max(0, nextThreshold - xp)
  };
}

export default function StoriesLibraryPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [stories, setStories] = useState([]);
  const [ratings, setRatings] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [genreFilter, setGenreFilter] = useState('all');
  const [sortOrder, setSortOrder] = useState('ai');
  const [selectedStory, setSelectedStory] = useState(null);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const list = await dataService.getStories();
        const ratingPairs = await Promise.all(
          list.map(async (s) => [s.id, await dataService.getStoryRating(s.id)])
        );
        if (active) {
          setStories(list);
          setRatings(Object.fromEntries(ratingPairs));
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const isStoryAuthor = (story) =>
    Boolean(
      user &&
        (story.authorId === user.id ||
          story.author === user.name ||
          (story.author && story.author.toLowerCase() === (user.name || '').toLowerCase()))
    );

  const allTabCount = useMemo(
    () => stories.filter((s) => s.status === 'published' || isStoryAuthor(s)).length,
    [stories, user]
  );

  const myTabCount = useMemo(() => stories.filter((s) => isStoryAuthor(s)).length, [stories, user]);

  const aiTopTwo = useMemo(() => {
    const publishedOnly = stories.filter((s) => s.status === 'published');
    return aiEngine.recommendStories(user, publishedOnly).slice(0, 2);
  }, [stories, user]);

  const filteredStories = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const g = genreFilter.toLowerCase();

    const pool =
      activeTab === 'my'
        ? stories.filter((s) => isStoryAuthor(s))
        : stories.filter((s) => s.status === 'published' || isStoryAuthor(s));

    const filtered = pool.filter((story) => {
      const matchesSearch =
        (story.title || '').toLowerCase().includes(q) ||
        (story.author || '').toLowerCase().includes(q) ||
        (story.description || '').toLowerCase().includes(q);
      const matchesGenre = g === 'all' || (story.genre || '').toLowerCase() === g;
      return matchesSearch && matchesGenre;
    });

    const sorted = [...filtered];
    if (sortOrder === 'rating') {
      sorted.sort((a, b) => {
        const rA = ratings[a.id] ? Number(ratings[a.id].average) : 0;
        const rB = ratings[b.id] ? Number(ratings[b.id].average) : 0;
        return rB - rA;
      });
    } else if (sortOrder === 'scenes') {
      sorted.sort((a, b) => (b.nodes ? b.nodes.length : 0) - (a.nodes ? a.nodes.length : 0));
    } else if (sortOrder === 'title') {
      sorted.sort((a, b) => (a.title || '').localeCompare(b.title || ''));
    }
    return sorted;
  }, [stories, activeTab, searchQuery, genreFilter, sortOrder, ratings, user]);

  const handleDeleteUserStory = async (storyId) => {
    if (!window.confirm('Are you sure you want to permanently delete this story?')) return;
    await dataService.deleteStory(storyId);
    setStories((prev) => prev.filter((s) => s.id !== storyId));
    showToast('STORY DELETED', 'Your story was removed.', '🗑️');
  };

  const xp = user?.xp ?? 100;
  const levelInfo = getLevelInfo(xp);

  return (
    <div className="reader-page">
      <MarqueeStrip text="⚡ AI-POWERED INTERACTIVE STORY ENGINE • CHOOSE YOUR DESTINY • COMMUNITY REVIEWS & RATINGS • USER STORY STUDIO •" />

      <header className="navbar">
        <BrandLogo label="STORY ENGINE" to="/" />
        <ul className="nav-links">
          <li>
            <Link to="/" className="nav-pill">
              Home
            </Link>
          </li>
          <li>
            <Link
              to="/studio"
              className="nav-pill"
              style={{ background: 'var(--color-sunburst, #facc15)', fontWeight: 800 }}
            >
              + Create Story
            </Link>
          </li>
          {user?.role === 'Admin' && (
            <li>
              <Link to="/admin" className="nav-pill">
                Admin Dashboard
              </Link>
            </li>
          )}
          <li>
            <ProfileMenu />
          </li>
        </ul>
      </header>

      <main className="reader-container">
        <section className="reader-stats-banner">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6, flexWrap: 'wrap' }}>
              <span className="xp-level-badge">
                ⭐ LEVEL {levelInfo.level}: {levelInfo.levelName.toUpperCase()}
              </span>
              <span style={{ fontWeight: 800, fontSize: 14 }}>{xp} XP Total</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
              <div className="xp-progress-track">
                <div className="xp-progress-fill" style={{ width: `${levelInfo.progressPct}%` }} />
              </div>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#555' }}>
                {levelInfo.remaining} XP to Next Level
              </span>
            </div>
          </div>

          <div>
            <div style={{ fontSize: 11, fontWeight: 800, textTransform: 'uppercase', marginBottom: 6, color: '#444' }}>
              Exploration Badges:
            </div>
            <div className="badges-row">
              <span className="badge-pill unlocked">🧭 Pathfinder</span>
              <span className="badge-pill unlocked">⏪ Time Warper</span>
              <span className="badge-pill unlocked">🌳 Branch Master</span>
              <span className="badge-pill unlocked">✍️ Creator</span>
            </div>
          </div>
        </section>

        <div
          className="library-header"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: 20,
            marginBottom: 20,
            borderBottom: '3px solid #000',
            paddingBottom: 20
          }}
        >
          <div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 36, marginBottom: 6 }}>BRANCHING ADVENTURES</h1>
            <p style={{ fontWeight: 700, fontSize: 15, color: '#333' }}>
              Traverse community universes or build and publish your own interactive branching stories.
            </p>
          </div>

          <div className="library-controls" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, author, or theme..."
                style={{
                  padding: '12px 20px 12px 42px',
                  border: '2px solid #000',
                  borderRadius: 100,
                  fontFamily: 'var(--font-ui)',
                  fontWeight: 700,
                  fontSize: 14,
                  boxShadow: '3px 3px 0px #000',
                  outline: 'none',
                  width: 280,
                  background: '#fff'
                }}
              />
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', opacity: 0.6 }}
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </div>

            <select
              value={genreFilter}
              onChange={(e) => setGenreFilter(e.target.value)}
              style={{
                padding: '12px 20px',
                border: '2px solid #000',
                borderRadius: 100,
                fontFamily: 'var(--font-ui)',
                fontWeight: 800,
                fontSize: 14,
                boxShadow: '3px 3px 0px #000',
                outline: 'none',
                background: '#fff',
                cursor: 'pointer'
              }}
            >
              <option value="all">All Genres</option>
              <option value="adventure">Adventure</option>
              <option value="cyberpunk">Cyberpunk</option>
              <option value="sci-fi">Sci-Fi</option>
              <option value="mystery">Mystery</option>
              <option value="fantasy">Fantasy</option>
              <option value="horror">Horror</option>
            </select>

            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              style={{
                padding: '12px 20px',
                border: '2px solid #000',
                borderRadius: 100,
                fontFamily: 'var(--font-ui)',
                fontWeight: 800,
                fontSize: 14,
                boxShadow: '3px 3px 0px #000',
                outline: 'none',
                background: '#fff',
                cursor: 'pointer'
              }}
            >
              <option value="ai">✨ AI Recommended</option>
              <option value="rating">⭐ Top Rated</option>
              <option value="scenes">📊 Most Scenes / Nodes</option>
              <option value="title">🔤 Title (A - Z)</option>
            </select>
          </div>
        </div>

        <div className="library-tabs-bar">
          <button
            type="button"
            className={`lib-tab-btn${activeTab === 'all' ? ' active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            🌍 Explore Community Library ({allTabCount})
          </button>
          <button
            type="button"
            className={`lib-tab-btn${activeTab === 'my' ? ' active' : ''}`}
            onClick={() => setActiveTab('my')}
          >
            ✍️ My Created Stories ({myTabCount})
          </button>
          <Link
            to="/studio"
            className="lib-tab-btn"
            style={{ marginLeft: 'auto', background: 'var(--color-sunburst)', borderColor: '#000' }}
          >
            + Create New Story
          </Link>
        </div>

        {aiTopTwo.length > 0 && activeTab === 'all' && (
          <section className="ai-recommend-section">
            <div className="ai-header-pill">🤖 AI COSINE-SIMILARITY RECOMMENDATION</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 20 }}>
              {aiTopTwo.map((story) => {
                const ratingObj = ratings[story.id] || { average: '5.0', count: 0 };
                return (
                  <div
                    key={story.id}
                    className="story-card"
                    style={{
                      border: '3px solid #000',
                      background: 'linear-gradient(135deg, #ffffff 0%, #fffde7 100%)'
                    }}
                  >
                    <img
                      src={story.imageURL || FALLBACK_IMG}
                      alt={story.title}
                      onError={(e) => {
                        e.currentTarget.src = FALLBACK_IMG;
                      }}
                    />
                    <div className="story-card-content">
                      <div
                        style={{
                          display: 'flex',
                          gap: 8,
                          marginBottom: 10,
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          flexWrap: 'wrap'
                        }}
                      >
                        <span className="badge-genre">{(story.genre || 'Adventure').toUpperCase()}</span>
                        <span
                          style={{
                            background: 'var(--color-sunburst, #facc15)',
                            color: '#000',
                            padding: '4px 12px',
                            borderRadius: 100,
                            border: '2px solid #000',
                            fontWeight: 800,
                            fontSize: 12
                          }}
                        >
                          🎯 {story.aiMatchPercent}% MATCH &bull; ⭐ {ratingObj.average}
                        </span>
                      </div>
                      <h2>{story.title}</h2>
                      <p style={{ fontSize: 13, fontWeight: 700, color: '#555', marginBottom: 12 }}>
                        💡 {story.aiReason}
                      </p>
                      <button
                        type="button"
                        className="primary-btn"
                        onClick={() => setSelectedStory(story)}
                        style={{ background: 'var(--color-voltage-violet, #6366f1)', color: '#fff' }}
                      >
                        ⚡ Explore Recommended Path →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <section className="stories-container">
          {loading ? (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 48, fontWeight: 800 }}>
              Loading branching universes...
            </div>
          ) : filteredStories.length === 0 ? (
            activeTab === 'my' ? (
              <div
                style={{
                  gridColumn: '1 / -1',
                  textAlign: 'center',
                  padding: '48px 24px',
                  background: '#fff',
                  border: '2px dashed #000',
                  borderRadius: 28,
                  boxShadow: '4px 4px 0 #000'
                }}
              >
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 26, marginBottom: 10 }}>
                  YOU HAVEN&apos;T CREATED ANY STORIES YET
                </h2>
                <p style={{ fontWeight: 700, fontSize: 15, color: '#444', marginBottom: 18 }}>
                  Build your own interactive branching universe with the visual graph editor and AI co-pilot!
                </p>
                <Link to="/studio" className="primary-btn" style={{ display: 'inline-flex', width: 'auto', padding: '12px 28px' }}>
                  + Create Your First Story
                </Link>
              </div>
            ) : (
              <div
                style={{
                  gridColumn: '1 / -1',
                  textAlign: 'center',
                  padding: '48px 24px',
                  background: '#fff',
                  border: '2px dashed #000',
                  borderRadius: 28,
                  boxShadow: '4px 4px 0 #000'
                }}
              >
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 28, marginBottom: 12 }}>NO STORIES FOUND</h2>
                <p style={{ fontWeight: 700, fontSize: 15, color: '#444' }}>
                  Try adjusting your search query or genre filter.
                </p>
              </div>
            )
          ) : (
            filteredStories.map((story) => {
              const sceneCount = story.nodes ? story.nodes.length : 0;
              const isCompleted = user?.completedStories?.includes(story.id);
              const isAuthor = isStoryAuthor(story);
              const ratingObj = ratings[story.id] || { average: '5.0', count: 0 };

              return (
                <div key={story.id} className="story-card">
                  <img
                    src={story.imageURL || FALLBACK_IMG}
                    alt={story.title}
                    onError={(e) => {
                      e.currentTarget.src = FALLBACK_IMG;
                    }}
                  />
                  <div className="story-card-content">
                    <div
                      style={{
                        display: 'flex',
                        gap: 8,
                        marginBottom: 10,
                        flexWrap: 'wrap',
                        alignItems: 'center',
                        justifyContent: 'space-between'
                      }}
                    >
                      <span className="badge-genre">{(story.genre || 'General').toUpperCase()}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span
                          style={{
                            background: '#fff',
                            border: '2px solid #000',
                            borderRadius: 100,
                            padding: '2px 10px',
                            fontWeight: 800,
                            fontSize: 12,
                            boxShadow: '2px 2px 0 #000'
                          }}
                        >
                          ⭐ {ratingObj.average} ({ratingObj.count})
                        </span>
                        {isCompleted && (
                          <span
                            style={{
                              background: '#34d399',
                              color: '#000',
                              border: '2px solid #000',
                              borderRadius: 100,
                              padding: '2px 8px',
                              fontWeight: 800,
                              fontSize: 11
                            }}
                          >
                            ✅ PLAYED
                          </span>
                        )}
                      </div>
                    </div>

                    <h2>{story.title}</h2>
                    <div className="author-tag" style={{ marginBottom: 8 }}>
                      ✍️ BY {(story.author || 'CREATOR').toUpperCase()} {isAuthor ? '(YOU)' : ''}
                    </div>
                    <p>{story.description || ''}</p>
                    <div className="stat-lockup-box" style={{ marginBottom: 16 }}>
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                        <rect x="3" y="3" width="7" height="7" />
                        <rect x="14" y="3" width="7" height="7" />
                        <rect x="14" y="14" width="7" height="7" />
                        <rect x="3" y="14" width="7" height="7" />
                      </svg>
                      <span>
                        <strong>{sceneCount}</strong> SCENES / NODES
                      </span>
                    </div>

                    <button type="button" className="primary-btn" onClick={() => setSelectedStory(story)}>
                      Begin Story Experience →
                    </button>

                    {isAuthor && (
                      <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                        <Link
                          to={`/studio?id=${encodeURIComponent(story.id)}`}
                          className="secondary-btn"
                          style={{ flex: 1, textAlign: 'center', fontSize: 12, padding: 8 }}
                        >
                          ✏️ Edit Graph
                        </Link>
                        <button
                          type="button"
                          className="danger-btn"
                          onClick={() => handleDeleteUserStory(story.id)}
                          style={{ fontSize: 12, padding: '8px 14px' }}
                        >
                          🗑️
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </section>
      </main>

      <StoryDetailModal
        story={selectedStory}
        onClose={() => setSelectedStory(null)}
        onEnterWorld={(id) => navigate(`/play?id=${encodeURIComponent(id)}`)}
        onReviewSubmitted={(storyId, newRating) =>
          setRatings((prev) => ({ ...prev, [storyId]: newRating }))
        }
      />
    </div>
  );
}
