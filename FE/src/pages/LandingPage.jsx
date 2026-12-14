import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BrandLogo, MarqueeStrip, ProfileMenu } from '../components/Navbar';

const DEMO_SCENES = {
  0: {
    title: 'SCENE #1: THE FORK IN THE MIST',
    text: 'You stand before an ancient moss-covered stone archway. To your left, a narrow cobblestone path leads into the whispering forest. To your right, a torchlit corridor descends into underground vaults.',
    choices: [
      { text: '1. Take the whispering forest path', next: 1 },
      { text: '2. Descend into the torchlit vaults', next: 2 }
    ]
  },
  1: {
    title: 'SCENE #2A: THE WHISPERING FOREST',
    text: 'The canopy closes above you, filtering golden light onto glowing flora. You hear soft footfalls behind a towering ancient oak. A hooded ranger steps into view holding a glowing compass.',
    choices: [
      { text: 'Greet the ranger and ask for directions', next: 3 },
      { text: 'Draw your sword and demand answers', next: 4 }
    ]
  },
  2: {
    title: 'SCENE #2B: THE UNDERGROUND VAULTS',
    text: 'Echoes ring out as you step onto cold subterranean flagstones. Torchlight illuminates ancient runes carved into the subterranean walls. A locked iron chest sits on an altar.',
    choices: [
      { text: 'Inspect the ancient runes on the wall', next: 4 },
      { text: 'Try to pick the iron chest lock', next: 3 }
    ]
  },
  3: {
    title: 'VICTORY: THE DISCOVERY ENDING 🏆',
    text: 'Your wisdom leads you to an ancient artifact of immense power! You unlocked Ending #1 and earned +25 Bonus XP!',
    choices: [{ text: '🔄 Reset Live Demo Sandbox', next: 0 }]
  },
  4: {
    title: 'DESTINY: THE MYSTIC TREASURE ENDING 🌟',
    text: 'Your bold decision reveals a hidden chamber filled with ancient knowledge! You unlocked Ending #2!',
    choices: [{ text: '🔄 Reset Live Demo Sandbox', next: 0 }]
  }
};

export default function LandingPage() {
  const { user } = useAuth();
  const [demoSceneId, setDemoSceneId] = useState(0);
  const [demoXp, setDemoXp] = useState(100);

  const currentDemo = DEMO_SCENES[demoSceneId] || DEMO_SCENES[0];

  const handleDemoChoice = (nextId) => {
    if (nextId === 0) {
      setDemoSceneId(0);
      setDemoXp(100);
      return;
    }
    setDemoSceneId(nextId);
    setDemoXp((prev) => prev + 15);
  };

  return (
    <div className="landing-page">
      <MarqueeStrip text="⚡ DYNAMIC STORY ENGINE • CHOOSE YOUR OWN ADVENTURE • DIRECTED GRAPH ENGINE • NO DEAD ENDS • TIME-WARP RETREAT • EARN XP •" />

      <header className="navbar">
        <BrandLogo label="STORY ENGINE" to="/" />
        <ul className="nav-links">
          <li>
            <a href="#stories" className="nav-pill">
              📖 Stories
            </a>
          </li>
          <li>
            <a href="#features" className="nav-pill">
              ⚡ Features
            </a>
          </li>
          <li>
            <a href="#reviews" className="nav-pill">
              ⭐ Reviews
            </a>
          </li>
          <li>
            <ProfileMenu redirectOnLogout="/" />
          </li>
        </ul>
      </header>

      <section className="hero">
        <div className="hero-content">
          <div className="hero-badge">⚡ INTERACTIVE BRANCHING FICTION ENGINE</div>
          <h1>
            YOUR CHOICES.
            <br />
            YOUR DESTINY.
          </h1>
          <p className="hero-subtitle">
            Immerse yourself in dynamic choose-your-own-adventure narratives where every decision creates a new
            reality. Explore multiple endings, earn XP, and retreat through time!
          </p>

          <div className="hero-cta">
            <Link to="/stories" className="primary-btn">
              🚀 Launch Story Library →
            </Link>
            {user && user.role === 'Admin' ? (
              <Link to="/admin" className="secondary-btn">
                🛠️ Admin Dashboard
              </Link>
            ) : (
              <a href="#sandbox" className="secondary-btn">
                ✨ Try Live Demo
              </a>
            )}
          </div>

          <div className="video-showcase-box" style={{ marginBottom: 44, maxWidth: '100%', width: '100%' }}>
            <div className="video-window-bar">
              <div className="window-dots">
                <span className="window-dot" style={{ background: 'var(--color-ember)' }} />
                <span className="window-dot" style={{ background: 'var(--color-sunburst)' }} />
                <span className="window-dot" style={{ background: 'var(--color-mint-pop)' }} />
              </div>
              <span>⚡ REAL-TIME NARRATIVE ENGINE STREAM</span>
              <span>LIVE 1080P</span>
            </div>
            <div className="video-frame-container" style={{ height: 520 }}>
              <video autoPlay loop muted playsInline className="dedicated-video">
                <source src="/narrative-engine.mp4" type="video/mp4" />
              </video>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginBottom: 20 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 10,
                background: 'var(--color-lavender)',
                border: '3px solid #000',
                borderRadius: 100,
                padding: '8px 24px',
                boxShadow: '4px 4px 0 #000',
                marginBottom: 16
              }}
            >
              <span
                style={{
                  fontWeight: 800,
                  fontSize: 13,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}
              >
                ✨ NOW IT&apos;S YOUR TURN
              </span>
            </div>
            <h2 style={{ fontSize: 'clamp(28px, 4.5vw, 48px)', marginBottom: 10, lineHeight: 1.05 }}>
              TRY THE STORY ENGINE YOURSELF
            </h2>
            <p
              style={{
                fontSize: 17,
                fontWeight: 700,
                maxWidth: 580,
                margin: '0 auto',
                color: '#333',
                lineHeight: 1.55
              }}
            >
              Read the scene below, then pick a choice — watch how the story branches in real time. This is
              exactly how the full game works.
            </p>
          </div>

          <div className="teaser-sandbox" id="sandbox">
            <div className="sandbox-header">
              <span className="sandbox-tag">LIVE ENGINE PREVIEW</span>
              <span style={{ fontWeight: 800, fontSize: 13 }}>⭐ XP: {demoXp}</span>
            </div>
            <h3 className="sandbox-scene-title">{currentDemo.title}</h3>
            <p className="sandbox-scene-text">{currentDemo.text}</p>
            <div className="sandbox-choices">
              {currentDemo.choices.map((c, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="sandbox-choice-btn"
                  onClick={() => handleDemoChoice(c.next)}
                >
                  <span>{c.text}</span>
                  <span>→</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="stats-section">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-number">100+</div>
            <div className="stat-label">Branching Story Paths</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">10K+</div>
            <div className="stat-label">Player Choices Decided</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">100%</div>
            <div className="stat-label">Graph Loop Protection</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">4.9★</div>
            <div className="stat-label">Reader Satisfaction</div>
          </div>
        </div>
      </section>

      <section className="features-section" id="features">
        <div className="section-title-wrap">
          <h2>BUILT FOR READERS &amp; CREATORS</h2>
          <p>Engineered with state-of-the-art directed graph validation and interactive choice mechanics.</p>
        </div>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🗺️</div>
            <h3>Directed Graph Logic</h3>
            <p>
              No dead-end loops or orphan nodes. Algorithms guarantee every path leads to a satisfying narrative
              outcome.
            </p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">⚡</div>
            <h3>XP &amp; Rewards</h3>
            <p>
              Earn XP upon completing stories and unlocking unique story endings to level up your reader profile.
            </p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">⏪</div>
            <h3>Time-Warp Retreat</h3>
            <p>
              Made a fatal choice? Use your retreat token to step back through time and alter your path without
              restarting.
            </p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🎨</div>
            <h3>Visual Node Builder</h3>
            <p>
              Creators can write branching scenes, connect decision points, set win/lose endings, and publish
              instantly.
            </p>
          </div>
        </div>
      </section>

      <section className="stories-showcase-section" id="stories">
        <div className="section-title-wrap">
          <h2>FEATURED ADVENTURES</h2>
          <p>Dive into top-rated branching fiction experiences created by our community.</p>
        </div>

        <div className="showcase-grid">
          <div className="showcase-card">
            <img
              src="https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80"
              alt="The Lost Kingdom"
            />
            <div className="showcase-card-body">
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <span className="user-role-badge">ADVENTURE</span>
                <span className="user-role-badge" style={{ background: 'var(--color-mint-pop)' }}>
                  PUBLISHED
                </span>
              </div>
              <h3>THE LOST KINGDOM</h3>
              <p>A fantasy branching adventure where your decisions determine the fate of an ancient realm.</p>
              <Link
                to="/stories"
                className="primary-btn"
                style={{ marginTop: 'auto', padding: '12px 20px', fontSize: 14 }}
              >
                Read Story →
              </Link>
            </div>
          </div>

          <div className="showcase-card">
            <img
              src="https://images.unsplash.com/photo-1509198397868-475647b2a1e5?auto=format&fit=crop&w=800&q=80"
              alt="Neon Rebellion"
            />
            <div className="showcase-card-body">
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <span className="user-role-badge" style={{ background: 'var(--color-lavender)' }}>
                  CYBERPUNK
                </span>
                <span className="user-role-badge" style={{ background: 'var(--color-mint-pop)' }}>
                  PUBLISHED
                </span>
              </div>
              <h3>NEON REBELLION 2099</h3>
              <p>Navigate a futuristic metropolis as a rogue hacker infiltrating corporate mainframe systems.</p>
              <Link
                to="/stories"
                className="primary-btn"
                style={{ marginTop: 'auto', padding: '12px 20px', fontSize: 14 }}
              >
                Read Story →
              </Link>
            </div>
          </div>

          <div className="showcase-card">
            <img
              src="https://images.unsplash.com/photo-1514539079130-25950c84af65?auto=format&fit=crop&w=800&q=80"
              alt="Shadows of Eldoria"
            />
            <div className="showcase-card-body">
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                <span className="user-role-badge" style={{ background: 'var(--color-sunburst)' }}>
                  MYSTERY
                </span>
                <span className="user-role-badge" style={{ background: 'var(--color-mint-pop)' }}>
                  PUBLISHED
                </span>
              </div>
              <h3>SHADOWS OF ELDORIA</h3>
              <p>Uncover secrets hidden in dark forests where every choice triggers unforeseen consequences.</p>
              <Link
                to="/stories"
                className="primary-btn"
                style={{ marginTop: 'auto', padding: '12px 20px', fontSize: 14 }}
              >
                Read Story →
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="how-section">
        <div className="section-title-wrap">
          <h2>HOW IT WORKS</h2>
          <p>Experience interactive fiction in three simple steps.</p>
        </div>

        <div className="steps-grid">
          <div className="step-card">
            <div className="step-number">01</div>
            <h3>Choose a Story</h3>
            <p>Browse through rich genres ranging from medieval fantasy to cyberpunk thrillers.</p>
          </div>
          <div className="step-card">
            <div className="step-number">02</div>
            <h3>Make Decisions</h3>
            <p>At key node scenes, pick your action. Every choice branches into new paths.</p>
          </div>
          <div className="step-card">
            <div className="step-number">03</div>
            <h3>Unlock Endings &amp; XP</h3>
            <p>Reach distinct endings, earn XP points, and trace your traversal path on the final graph!</p>
          </div>
        </div>
      </section>

      <section
        className="how-section"
        id="ai-architecture"
        style={{ background: '#ffffff', borderTop: '3px solid #000', borderBottom: '3px solid #000' }}
      >
        <div className="section-title-wrap">
          <div
            style={{
              background: 'var(--color-sunburst)',
              border: '2px solid #000',
              borderRadius: 100,
              padding: '4px 18px',
              fontWeight: 800,
              fontSize: 12,
              display: 'inline-block',
              boxShadow: '2px 2px 0 #000',
              marginBottom: 8
            }}
          >
            🧠 AI / ML &amp; DISCRETE GRAPH ARCHITECTURE
          </div>
          <h2>ENGINEERED FOR INTELLIGENT STORYTELLING</h2>
          <p>Combining Natural Language Processing, Graph Theory (DAG), and Cosine-Similarity Recommendation.</p>
        </div>

        <div className="features-grid">
          <div className="feature-card" style={{ background: 'var(--color-sky-wash)' }}>
            <div className="feature-icon">🔬</div>
            <h3>Real-Time NLP Sentiment Analysis</h3>
            <p>
              Lexical and semantic valence scoring continuously detects emotional shifts (Thrilling, Suspenseful,
              Heroic, Melancholy) and synchronizes ambient UI lighting and procedural audio.
            </p>
          </div>
          <div className="feature-card" style={{ background: 'var(--color-lavender)' }}>
            <div className="feature-icon">📊</div>
            <h3>Graph Theory &amp; DAG Validation</h3>
            <p>
              Implements BFS reachability and DFS cycle detection algorithms to eliminate orphan vertices, verify
              reachability, and compute Shannon narrative entropy (H).
            </p>
          </div>
          <div className="feature-card" style={{ background: 'var(--color-mint-pop)' }}>
            <div className="feature-icon">🤖</div>
            <h3>Generative AI Story Co-Pilot</h3>
            <p>
              Intelligent story tree auto-synthesizer and contextual choice generator capable of building balanced
              multi-branch narratives from a single high-concept prompt.
            </p>
          </div>
          <div className="feature-card" style={{ background: 'var(--color-sunburst)' }}>
            <div className="feature-icon">🎯</div>
            <h3>Vector Cosine Recommender</h3>
            <p>
              Learns reader affinity vectors across genre preferences and traversal depths to compute precise match
              scores for personalized discovery.
            </p>
          </div>
        </div>
      </section>

      <section className="reviews-section" id="reviews">
        <div className="section-title-wrap">
          <h2>READER REVIEWS</h2>
          <p>See what story explorers and RPG fans are saying.</p>
        </div>

        <div className="reviews-grid">
          <div className="review-card">
            <div className="review-user">
              <div className="avatar">A</div>
              <div>
                <div style={{ fontWeight: 800 }}>Alex Rivera</div>
                <div style={{ fontSize: 12, color: 'var(--color-voltage-violet)', fontWeight: 700 }}>
                  Avid Reader
                </div>
              </div>
            </div>
            <div style={{ marginBottom: 8 }}>★★★★★</div>
            <p style={{ fontStyle: 'italic' }}>
              &ldquo;The choices genuinely feel meaningful! Replaying stories to unlock every ending is super
              fun.&rdquo;
            </p>
          </div>

          <div className="review-card" style={{ background: 'var(--color-paper-white)' }}>
            <div className="review-user">
              <div className="avatar" style={{ background: 'var(--color-mint-pop)' }}>
                S
              </div>
              <div>
                <div style={{ fontWeight: 800 }}>Sophia Chen</div>
                <div style={{ fontSize: 12, color: 'var(--color-voltage-violet)', fontWeight: 700 }}>
                  Story Explorer
                </div>
              </div>
            </div>
            <div style={{ marginBottom: 8 }}>★★★★★</div>
            <p style={{ fontStyle: 'italic' }}>
              &ldquo;The Neo-brutalist Slush theme UI is gorgeous! Smooth transitions and crisp decision
              paths.&rdquo;
            </p>
          </div>

          <div className="review-card">
            <div className="review-user">
              <div className="avatar" style={{ background: 'var(--color-lavender)' }}>
                M
              </div>
              <div>
                <div style={{ fontWeight: 800 }}>Marcus Vance</div>
                <div style={{ fontSize: 12, color: 'var(--color-voltage-violet)', fontWeight: 700 }}>
                  RPG Enthusiast
                </div>
              </div>
            </div>
            <div style={{ marginBottom: 8 }}>★★★★★</div>
            <p style={{ fontStyle: 'italic' }}>
              &ldquo;The time-warp retreat feature saved my playthrough! Hands down the best interactive story
              engine.&rdquo;
            </p>
          </div>
        </div>
      </section>

      <section className="cta-banner">
        <h2>READY TO BEGIN YOUR JOURNEY?</h2>
        <p>Explore hundreds of branching narrative pathways or create your own adventure today.</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 16, flexWrap: 'wrap' }}>
          <Link to="/stories" className="primary-btn" style={{ background: '#000', color: '#fff' }}>
            🚀 Start Reading Now
          </Link>
          <Link to="/signup" className="secondary-btn">
            ✨ Create Free Account
          </Link>
        </div>
      </section>

      <footer>⚡ Dynamic Story Engine &bull; Interactive Reader Portal &bull; ReactJS Edition</footer>
    </div>
  );
}
