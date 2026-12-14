import React, { useState, useEffect } from 'react';
import { dataService } from '../services/dataService';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=800&q=80';

export default function StoryDetailModal({ story, onClose, onEnterWorld, onReviewSubmitted }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [reviews, setReviews] = useState([]);
  const [ratingInfo, setRatingInfo] = useState({ average: '5.0', count: 0 });
  const [selectedStars, setSelectedStars] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!story) return;
    let active = true;
    (async () => {
      const [revList, rInfo] = await Promise.all([
        dataService.getReviews(story.id),
        dataService.getStoryRating(story.id)
      ]);
      if (active) {
        setReviews(revList);
        setRatingInfo(rInfo);
        setSelectedStars(5);
        setComment('');
      }
    })();
    return () => {
      active = false;
    };
  }, [story]);

  if (!story) return null;

  const sceneCount = story.nodes ? story.nodes.length : 0;
  let endingsCount = story.nodes ? story.nodes.filter((n) => n.isEnding).length : 1;
  if (endingsCount === 0) endingsCount = 1;

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    const trimmed = comment.trim();
    if (!trimmed) {
      alert('Please write a short comment before submitting your review.');
      return;
    }

    setSubmitting(true);
    try {
      await dataService.saveReview({
        storyId: story.id,
        userId: user ? user.id || user.name : 'guest',
        userName: user ? user.name : 'Explorer',
        rating: selectedStars,
        comment: trimmed
      });
      showToast('REVIEW SUBMITTED!', 'Thank you for reviewing this story! ⭐', '💬');
      setComment('');
      const [revList, rInfo] = await Promise.all([
        dataService.getReviews(story.id),
        dataService.getStoryRating(story.id)
      ]);
      setReviews(revList);
      setRatingInfo(rInfo);
      if (onReviewSubmitted) onReviewSubmitted(story.id, rInfo);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="story-detail-modal-overlay" onClick={onClose}>
      <div className="story-detail-card" onClick={(e) => e.stopPropagation()}>
        <div className="story-detail-grid">
          <div className="detail-left-column">
            <img
              className="detail-cover-img"
              src={story.imageURL || FALLBACK_IMG}
              alt={story.title}
              onError={(e) => {
                e.currentTarget.src = FALLBACK_IMG;
              }}
            />

            <div className="detail-stats-grid">
              <div className="detail-stat-box yellow">
                <div className="detail-stat-num">{sceneCount}</div>
                <div className="detail-stat-label">SCENES / NODES</div>
              </div>
              <div className="detail-stat-box green">
                <div className="detail-stat-num">{endingsCount}</div>
                <div className="detail-stat-label">UNIQUE ENDINGS</div>
              </div>
            </div>

            <div className="detail-actions-row">
              <button
                type="button"
                className="enter-world-btn"
                onClick={() => onEnterWorld(story.id)}
              >
                ⚡ Begin Story Experience →
              </button>
              <button type="button" className="back-library-btn" onClick={onClose}>
                ← Back to Library
              </button>
            </div>
          </div>

          <div className="detail-right-column">
            <div className="detail-badges-row">
              <span className="badge-genre">{(story.genre || 'General').toUpperCase()}</span>
              <span
                style={{
                  background: '#facc15',
                  border: '2px solid #0f172a',
                  borderRadius: 100,
                  padding: '3px 12px',
                  fontWeight: 800,
                  fontSize: 12,
                  whiteSpace: 'nowrap',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4
                }}
              >
                ⭐ {ratingInfo.average} / 5 ({ratingInfo.count} Reviews)
              </span>
            </div>

            <h1 className="detail-title">{story.title}</h1>
            <div className="detail-author">✍️ Written by {(story.author || 'CREATOR').toUpperCase()}</div>

            <div className="detail-description-box">
              {story.description ||
                'Immerse yourself in a dynamic choose-your-own-adventure experience where your choices determine the story.'}
            </div>

            <div className="reviews-section-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 16, margin: 0, color: '#0f172a' }}>
                  💬 COMMUNITY REVIEWS &amp; RATINGS
                </h3>
                <span style={{ fontSize: 12, fontWeight: 800, color: '#475569' }}>{reviews.length} total</span>
              </div>

              <form
                onSubmit={handleReviewSubmit}
                style={{
                  background: '#ffffff',
                  border: '2px solid #0f172a',
                  borderRadius: 14,
                  padding: 14,
                  marginBottom: 14,
                  boxShadow: '2px 2px 0 #0f172a'
                }}
              >
                <div
                  style={{
                    fontWeight: 800,
                    fontSize: 12,
                    textTransform: 'uppercase',
                    marginBottom: 6,
                    color: '#0f172a'
                  }}
                >
                  Rate this Adventure:
                </div>
                <div className="star-rating-select" style={{ marginBottom: 8 }}>
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      onClick={() => setSelectedStars(star)}
                      style={{ color: star <= selectedStars ? '#f59e0b' : '#cbd5e1' }}
                    >
                      ★
                    </span>
                  ))}
                </div>
                <textarea
                  rows={2}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Write your thoughts, favorite branch, or review..."
                  style={{
                    width: '100%',
                    border: '2px solid #0f172a',
                    borderRadius: 10,
                    padding: 10,
                    fontFamily: 'var(--font-ui)',
                    fontWeight: 600,
                    fontSize: 13,
                    outline: 'none',
                    marginBottom: 8,
                    boxSizing: 'border-box'
                  }}
                />
                <div style={{ textAlign: 'right' }}>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="primary-btn"
                    style={{ width: 'auto', padding: '8px 20px', fontSize: 13 }}
                  >
                    {submitting ? 'Submitting...' : '💬 Submit Review'}
                  </button>
                </div>
              </form>

              <div style={{ maxHeight: 180, overflowY: 'auto', paddingRight: 4 }}>
                {reviews.length > 0 ? (
                  reviews.map((r) => (
                    <div key={r.id} className="review-card-item">
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginBottom: 6
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div
                            style={{
                              width: 26,
                              height: 26,
                              borderRadius: '50%',
                              background: 'var(--color-voltage-violet)',
                              color: '#fff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontWeight: 800,
                              fontSize: 12,
                              border: '1.5px solid #000'
                            }}
                          >
                            {(r.userName || 'U').charAt(0).toUpperCase()}
                          </div>
                          <strong style={{ fontSize: 13 }}>{r.userName || 'Explorer'}</strong>
                        </div>
                        <div style={{ color: '#f59e0b', fontSize: 14, fontWeight: 900 }}>
                          {'★'.repeat(r.rating || 5)}
                          {'☆'.repeat(Math.max(0, 5 - (r.rating || 5)))}
                        </div>
                      </div>
                      <p style={{ fontSize: 13, lineHeight: 1.5, fontWeight: 600, color: '#222', marginBottom: 4 }}>
                        &ldquo;{r.comment}&rdquo;
                      </p>
                      <div style={{ fontSize: 11, color: '#777', fontWeight: 700 }}>{r.timestamp || 'Recently'}</div>
                    </div>
                  ))
                ) : (
                  <p style={{ fontStyle: 'italic', color: '#666', fontSize: 13, fontWeight: 700, marginBottom: 12 }}>
                    No reviews yet. Be the first explorer to leave a review!
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
