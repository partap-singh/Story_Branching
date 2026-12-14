import React, { useState, useEffect } from 'react';

export function NodeModal({ open, initialNode, onSave, onClose }) {
  const [title, setTitle] = useState('');
  const [text, setText] = useState('');
  const [location, setLocation] = useState('');
  const [characters, setCharacters] = useState('');
  const [isEnding, setIsEnding] = useState(false);
  const [endingType, setEndingType] = useState('good');

  useEffect(() => {
    if (!open) return;
    if (initialNode) {
      setTitle(initialNode.title || '');
      setText(initialNode.text || '');
      setLocation(initialNode.location || '');
      setCharacters(Array.isArray(initialNode.characters) ? initialNode.characters.join(', ') : '');
      setIsEnding(Boolean(initialNode.isEnding));
      setEndingType(initialNode.endingType || 'good');
    } else {
      setTitle('');
      setText('');
      setLocation('');
      setCharacters('');
      setIsEnding(false);
      setEndingType('good');
    }
  }, [open, initialNode]);

  if (!open) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      id: initialNode ? initialNode.id : null,
      title: title.trim(),
      text: text.trim(),
      location: location.trim(),
      characters: characters
        .split(',')
        .map((c) => c.trim())
        .filter(Boolean),
      isEnding,
      endingType: isEnding ? endingType : null
    });
  };

  return (
    <div className="modal" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: 600, padding: 32, borderRadius: 28 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3 style={{ fontSize: 22, fontFamily: 'var(--font-display)' }}>
            {initialNode ? `EDIT SCENE: ${(initialNode.title || '').toUpperCase()}` : 'ADD SCENE NODE'}
          </h3>
          <button type="button" onClick={onClose} className="close-btn">
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="nodeTitle">SCENE TITLE *</label>
            <input
              id="nodeTitle"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. The Whispering Crossroad"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="nodeText">SCENE TEXT / NARRATIVE *</label>
            <textarea
              id="nodeText"
              rows={4}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Describe the scene narrative, environment, and dilemma..."
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
            <div className="form-group">
              <label htmlFor="nodeLocation">LOCATION NAME</label>
              <input
                id="nodeLocation"
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Oakhaven Border"
              />
            </div>

            <div className="form-group">
              <label htmlFor="nodeCharacters">CHARACTERS PRESENT (COMMA-SEPARATED)</label>
              <input
                id="nodeCharacters"
                type="text"
                value={characters}
                onChange={(e) => setCharacters(e.target.value)}
                placeholder="e.g. Traveler, Elder Vael"
              />
            </div>
          </div>

          <div className="form-group" style={{ marginTop: 8 }}>
            <label className="checkbox-toggle-card" htmlFor="isEnding">
              <input
                id="isEnding"
                type="checkbox"
                checked={isEnding}
                onChange={(e) => setIsEnding(e.target.checked)}
              />
              <div>
                <strong>🏁 THIS SCENE IS A STORY ENDING (TERMINAL NODE)</strong>
                <div style={{ fontSize: 12, fontWeight: 600, color: '#475569', marginTop: 2 }}>
                  Terminal nodes conclude the story and calculate final path statistics.
                </div>
              </div>
            </label>
          </div>

          {isEnding && (
            <div
              className="form-group"
              style={{
                background: '#f0fdf4',
                border: '2px solid #10b981',
                borderRadius: 16,
                padding: 16,
                marginTop: 12
              }}
            >
              <label htmlFor="endingType" style={{ color: '#065f46', fontWeight: 800, fontSize: 12, marginBottom: 6 }}>
                ENDING CLASSIFICATION *
              </label>
              <select
                id="endingType"
                value={endingType}
                onChange={(e) => setEndingType(e.target.value)}
                style={{ background: '#fff' }}
              >
                <option value="good">🏆 Good / Victorious Ending</option>
                <option value="tragic">🥀 Tragic / Sacrificial Ending</option>
                <option value="bad">💀 Fatal / Defeat Ending</option>
                <option value="neutral">⚖️ Neutral / Mystery Ending</option>
              </select>
            </div>
          )}

          <div className="form-actions" style={{ marginTop: 24 }}>
            <button type="button" onClick={onClose} className="secondary-btn">
              Cancel
            </button>
            <button type="submit" className="primary-btn">
              Save Scene Node
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ChoiceModal({ open, fromNode, otherNodes, initialChoice, onSave, onClose }) {
  const [text, setText] = useState('');
  const [targetNodeId, setTargetNodeId] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initialChoice) {
      setText(initialChoice.text || '');
      setTargetNodeId(initialChoice.targetNodeId || '');
    } else {
      setText('');
      setTargetNodeId('');
    }
  }, [open, initialChoice]);

  if (!open || !fromNode) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim() || !targetNodeId) {
      alert('Please fill in all choice fields.');
      return;
    }
    onSave({
      fromNodeId: fromNode.id,
      choiceId: initialChoice ? initialChoice.id : null,
      text: text.trim(),
      targetNodeId
    });
  };

  return (
    <div className="modal" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: 580, padding: 32, borderRadius: 28 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3 style={{ fontSize: 20, fontFamily: 'var(--font-display)' }}>
            {initialChoice ? 'EDIT CHOICE EDGE' : `ADD CHOICE FROM: ${(fromNode.title || '').toUpperCase()}`}
          </h3>
          <button type="button" className="close-btn" onClick={onClose}>
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="choiceText">CHOICE TEXT (ACTION PROMPT) *</label>
            <input
              id="choiceText"
              type="text"
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="e.g. Venture deep into the Whispering Woods"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="choiceTargetNode">TARGET DESTINATION SCENE *</label>
            <select
              id="choiceTargetNode"
              value={targetNodeId}
              onChange={(e) => setTargetNodeId(e.target.value)}
              required
            >
              <option value="">-- Select Destination Scene --</option>
              {otherNodes.map((n) => (
                <option key={n.id} value={n.id}>
                  {n.title} ({n.isEnding ? 'Ending' : 'Scene'})
                </option>
              ))}
            </select>
          </div>

          <div className="form-actions" style={{ marginTop: 24 }}>
            <button type="button" className="secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-btn">
              Save Choice Edge
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function AITreeModal({ open, onSynthesize, onClose }) {
  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('sci-fi');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const handleRun = async () => {
    setLoading(true);
    try {
      await onSynthesize({
        title: title.trim() || 'AI Generated Branching Universe',
        genre
      });
      setTitle('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal" onClick={onClose}>
      <div
        className="modal-content"
        style={{ maxWidth: 560, padding: 32, borderRadius: 28 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h3 style={{ fontSize: 20, fontFamily: 'var(--font-display)' }}>🤖 AI STORY SYNTHESIZER</h3>
          <button type="button" className="close-btn" onClick={onClose}>
            &times;
          </button>
        </div>

        <div
          style={{
            background: 'linear-gradient(135deg, #5c4ade22 0%, #4da2ff22 100%)',
            border: '2px solid #5c4ade',
            borderRadius: 16,
            padding: '14px 18px',
            marginBottom: 20,
            fontSize: 13,
            fontWeight: 700,
            color: '#3730a3'
          }}
        >
          🧠 Auto-synthesize a complete branching story graph with 6 scenes and 3 endings using AI scene generation.
        </div>

        <div className="form-group">
          <label htmlFor="aiTreeTitle">STORY TITLE</label>
          <input
            id="aiTreeTitle"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. The Last Quantum Gate"
          />
        </div>

        <div className="form-group">
          <label htmlFor="aiTreeGenre">GENRE</label>
          <select id="aiTreeGenre" value={genre} onChange={(e) => setGenre(e.target.value)}>
            <option value="adventure">🏰 Adventure</option>
            <option value="cyberpunk">🌃 Cyberpunk</option>
            <option value="sci-fi">🚀 Sci-Fi</option>
            <option value="fantasy">🧙 Fantasy</option>
            <option value="mystery">🔍 Mystery</option>
            <option value="horror">🎃 Horror</option>
          </select>
        </div>

        <div className="form-actions" style={{ marginTop: 24 }}>
          <button type="button" className="secondary-btn" onClick={onClose}>
            Cancel
          </button>
          <button
            type="button"
            disabled={loading}
            className="primary-btn"
            onClick={handleRun}
            style={{ background: 'linear-gradient(135deg, #5c4ade, #4da2ff)', color: '#fff' }}
          >
            {loading ? '⚡ Synthesizing Graph Tree...' : '⚡ Auto-Synthesize Story Tree'}
          </button>
        </div>
      </div>
    </div>
  );
}
