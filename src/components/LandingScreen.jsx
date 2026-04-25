// ============================================================
// LearnMate — Landing / Onboarding Screen (Screen 1)
// ============================================================
import { useState, useCallback, useEffect, useRef } from 'react';

const LEVELS = [
  { id: 'beginner',     emoji: '🌱', label: 'Beginner',     desc: 'Start from scratch' },
  { id: 'intermediate', emoji: '⚡', label: 'Intermediate', desc: 'I know the basics' },
  { id: 'advanced',     emoji: '🔥', label: 'Advanced',     desc: 'Go deep & technical' },
];

const EXAMPLE_TOPICS = ['Machine Learning', 'World War II', 'Guitar Basics', 'Black Holes'];

// TEST: debounce should delay function calls by specified ms and cancel on rapid calls
function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

export default function LandingScreen({ onStart }) {
  const [topic, setTopic]       = useState('');
  const [level, setLevel]       = useState('beginner');
  const [animIdx, setAnimIdx]   = useState(0);
  const inputRef                = useRef(null);
  const debouncedTopic          = useDebounce(topic, 300);

  // Stagger animation index for hero elements
  useEffect(() => {
    const id = setInterval(() => setAnimIdx(i => Math.min(i + 1, 10)), 80);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // TEST: handleStart should not fire when topic is empty or whitespace only
  const handleStart = useCallback(() => {
    const trimmed = debouncedTopic.trim();
    if (!trimmed) return;
    onStart({ topic: trimmed, level });
  }, [debouncedTopic, level, onStart]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleStart();
    }
  }, [handleStart]);

  const handleChipClick = useCallback((t) => {
    setTopic(t);
    inputRef.current?.focus();
  }, []);

  return (
    <div className="grid-bg" style={styles.wrapper}>
      {/* Logo */}
      <header style={styles.header} className={animIdx >= 1 ? 'fade-in' : 'invisible'}>
        <div style={styles.logo} aria-label="LearnMate">
          <span style={styles.logoIcon}>✦</span>
          <span style={styles.logoText}>LearnMate</span>
        </div>
      </header>

      {/* Hero */}
      <main style={styles.main}>
        <div style={styles.heroWrap}>
          {/* Badge */}
          <div style={{ ...styles.badge, ...(animIdx >= 2 ? {} : { opacity: 0 }) }}
               className={animIdx >= 2 ? 'slide-up' : ''}>
            <span style={styles.badgeDot} />
            AI-Powered · Adaptive · Personalized
          </div>

          {/* Heading */}
          <h1 style={{ ...styles.heading, ...(animIdx >= 3 ? {} : { opacity: 0 }) }}
              className={animIdx >= 3 ? 'slide-up' : ''}>
            What do you want to<br />
            <span style={styles.headingAccent}>learn today?</span>
          </h1>

          {/* Subtext */}
          <p style={{ ...styles.sub, ...(animIdx >= 4 ? {} : { opacity: 0 }) }}
             className={animIdx >= 4 ? 'slide-up' : ''}>
            Your AI tutor that adapts to your pace and understanding
          </p>

          {/* Input */}
          <div style={{ ...styles.inputWrap, ...(animIdx >= 5 ? {} : { opacity: 0 }) }}
               className={animIdx >= 5 ? 'slide-up' : ''}>
            <input
              ref={inputRef}
              id="topic-input"
              type="text"
              value={topic}
              onChange={e => setTopic(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Enter any topic — Python, Quantum Physics, History..."
              style={styles.input}
              aria-label="Enter a topic to learn"
              maxLength={200}
            />
          </div>

          {/* Level cards */}
          <div role="radiogroup" aria-label="Select skill level"
               style={{ ...styles.levelRow, ...(animIdx >= 6 ? {} : { opacity: 0 }) }}
               className={animIdx >= 6 ? 'slide-up' : ''}>
            {LEVELS.map(l => (
              <button
                key={l.id}
                role="radio"
                aria-checked={level === l.id}
                onClick={() => setLevel(l.id)}
                style={{
                  ...styles.levelCard,
                  ...(level === l.id ? styles.levelCardActive : {}),
                }}
                aria-label={`${l.label}: ${l.desc}`}
              >
                <span style={styles.levelEmoji}>{l.emoji}</span>
                <span style={styles.levelLabel}>{l.label}</span>
                <span style={styles.levelDesc}>{l.desc}</span>
              </button>
            ))}
          </div>

          {/* CTA Button */}
          <button
            id="start-btn"
            onClick={handleStart}
            disabled={!debouncedTopic.trim()}
            style={{
              ...styles.startBtn,
              ...(animIdx >= 7 ? {} : { opacity: 0 }),
              ...(!debouncedTopic.trim() ? styles.startBtnDisabled : {}),
            }}
            className={animIdx >= 7 ? 'slide-up' : ''}
            aria-label="Start learning"
          >
            Start Learning →
          </button>

          {/* Example chips */}
          <div style={{ ...styles.chipsRow, ...(animIdx >= 8 ? {} : { opacity: 0 }) }}
               className={animIdx >= 8 ? 'slide-up' : ''}>
            <span style={styles.chipsLabel}>Try:</span>
            {EXAMPLE_TOPICS.map(t => (
              <button
                key={t}
                onClick={() => handleChipClick(t)}
                style={styles.chip}
                aria-label={`Use example topic: ${t}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

/* --- Inline Styles --- */
const styles = {
  wrapper: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    position: 'relative',
  },
  header: {
    padding: '20px 32px',
    display: 'flex',
    alignItems: 'center',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  logoIcon: {
    fontSize: '20px',
    color: '#4ade80',
    lineHeight: 1,
  },
  logoText: {
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: 700,
    fontSize: '18px',
    color: '#ffffff',
    letterSpacing: '-0.3px',
  },
  main: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px 24px 60px',
  },
  heroWrap: {
    maxWidth: '600px',
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '24px',
    textAlign: 'center',
  },
  badge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '8px',
    background: 'rgba(74,222,128,0.1)',
    border: '1px solid rgba(74,222,128,0.2)',
    borderRadius: '9999px',
    padding: '6px 16px',
    fontSize: '12px',
    fontWeight: 500,
    color: '#4ade80',
    letterSpacing: '0.5px',
    textTransform: 'uppercase',
  },
  badgeDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    background: '#4ade80',
    boxShadow: '0 0 8px #4ade80',
    display: 'inline-block',
  },
  heading: {
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: 'clamp(32px, 6vw, 54px)',
    fontWeight: 700,
    color: '#ffffff',
    lineHeight: 1.15,
    letterSpacing: '-1px',
  },
  headingAccent: {
    color: '#4ade80',
  },
  sub: {
    fontSize: '17px',
    color: '#888888',
    maxWidth: '440px',
    lineHeight: 1.6,
  },
  inputWrap: {
    width: '100%',
  },
  input: {
    width: '100%',
    padding: '16px 20px',
    background: '#1a1a1a',
    border: '1.5px solid #2a2a2a',
    borderRadius: '14px',
    color: '#ffffff',
    fontSize: '16px',
    outline: 'none',
    transition: 'border-color 0.2s, box-shadow 0.2s',
    lineHeight: 1.5,
  },
  levelRow: {
    display: 'flex',
    gap: '12px',
    width: '100%',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  levelCard: {
    flex: '1 1 130px',
    minWidth: '120px',
    maxWidth: '175px',
    padding: '14px 12px',
    background: '#1a1a1a',
    border: '1.5px solid #2a2a2a',
    borderRadius: '14px',
    cursor: 'pointer',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '5px',
    transition: 'border-color 0.2s, box-shadow 0.2s, transform 0.18s',
    color: '#ffffff',
  },
  levelCardActive: {
    borderColor: '#4ade80',
    boxShadow: '0 0 0 1px #4ade80, 0 0 20px rgba(74,222,128,0.2)',
    transform: 'translateY(-2px)',
  },
  levelEmoji: {
    fontSize: '24px',
    lineHeight: 1,
  },
  levelLabel: {
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: 600,
    fontSize: '14px',
    color: '#ffffff',
  },
  levelDesc: {
    fontSize: '11px',
    color: '#888888',
  },
  startBtn: {
    width: '100%',
    padding: '16px',
    background: 'linear-gradient(135deg, #4ade80, #22c55e)',
    color: '#0a0a0a',
    borderRadius: '14px',
    fontSize: '16px',
    fontWeight: 700,
    fontFamily: "'Space Grotesk', sans-serif",
    cursor: 'pointer',
    transition: 'opacity 0.2s, transform 0.2s, box-shadow 0.2s',
    boxShadow: '0 4px 20px rgba(74,222,128,0.35)',
    letterSpacing: '-0.2px',
    border: 'none',
  },
  startBtnDisabled: {
    opacity: 0.4,
    cursor: 'not-allowed',
    boxShadow: 'none',
    background: '#2a2a2a',
    color: '#888888',
  },
  chipsRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  chipsLabel: {
    fontSize: '13px',
    color: '#555555',
  },
  chip: {
    padding: '6px 14px',
    background: '#1a1a1a',
    border: '1px solid #2a2a2a',
    borderRadius: '9999px',
    color: '#888888',
    fontSize: '13px',
    cursor: 'pointer',
    transition: 'border-color 0.18s, color 0.18s, transform 0.18s',
    fontFamily: "'DM Sans', sans-serif",
  },
  invisible: { opacity: 0 },
};
