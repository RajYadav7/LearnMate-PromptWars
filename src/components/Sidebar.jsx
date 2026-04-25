// ============================================================
// LearnMate — Left Sidebar Component
// ============================================================
import { useCallback } from 'react';

// TEST: formatScore should return '--' when quizzesTaken is 0
function formatScore(correct, total) {
  if (!total) return '--';
  return `${Math.round((correct / total) * 100)}%`;
}

// TEST: getLevelBadge should return correct emoji and color for each level
function getLevelBadge(level) {
  const map = {
    beginner:     { emoji: '🌱', color: '#86efac' },
    intermediate: { emoji: '⚡', color: '#fbbf24' },
    advanced:     { emoji: '🔥', color: '#f87171' },
  };
  return map[level] || map.beginner;
}

export default function Sidebar({
  topic, level, topicsCovered, stats, onNewTopic, isMobileOpen, onMobileClose
}) {
  const badge  = getLevelBadge(level);
  const score  = formatScore(stats.correctAnswers, stats.quizzesTaken);
  const search = encodeURIComponent(topic || 'learning');

  const handleNewTopic = useCallback(() => {
    onMobileClose?.();
    onNewTopic();
  }, [onNewTopic, onMobileClose]);

  return (
    <>
      {/* Mobile overlay */}
      {isMobileOpen && (
        <div
          style={styles.overlay}
          onClick={onMobileClose}
          aria-hidden="true"
        />
      )}

      <aside
        style={{
          ...styles.sidebar,
          ...(isMobileOpen ? styles.sidebarMobileOpen : {}),
        }}
        aria-label="Learning session sidebar"
      >
        {/* Logo */}
        <div style={styles.logoRow}>
          <span style={styles.logoIcon}>✦</span>
          <span style={styles.logoText}>LearnMate</span>
          <button
            onClick={onMobileClose}
            style={styles.closeBtn}
            aria-label="Close sidebar"
            className="sidebar-close-btn"
          >✕</button>
        </div>

        <div style={styles.scrollArea}>
          {/* Current session */}
          <section style={styles.section} aria-labelledby="session-heading">
            <h2 id="session-heading" style={styles.sectionTitle}>Current Session</h2>
            <div style={styles.sessionCard}>
              <p style={styles.sessionTopic}>{topic}</p>
              <span style={{ ...styles.levelBadge, color: badge.color, borderColor: badge.color + '44' }}>
                {badge.emoji} {level.charAt(0).toUpperCase() + level.slice(1)}
              </span>
            </div>
          </section>

          {/* Topics covered */}
          <section style={styles.section} aria-labelledby="topics-heading">
            <h2 id="topics-heading" style={styles.sectionTitle}>
              Topics Covered
              <span style={styles.topicCount}>{topicsCovered.length}</span>
            </h2>
            {topicsCovered.length === 0 ? (
              <p style={styles.emptyText}>Topics will appear as you learn…</p>
            ) : (
              <ul style={styles.topicList} aria-label="Covered topics">
                {topicsCovered.map((t, i) => (
                  <li key={i} style={styles.topicItem} className="slide-up">
                    <span style={styles.checkmark} aria-hidden="true">✓</span>
                    <span style={styles.topicName}>{t}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* Session stats */}
          <section style={styles.section} aria-labelledby="stats-heading">
            <h2 id="stats-heading" style={styles.sectionTitle}>Session Stats</h2>
            <div style={styles.statsGrid}>
              <StatBox label="Messages" value={stats.messageCount} icon="💬" />
              <StatBox label="Quizzes"  value={stats.quizzesTaken} icon="🧪" />
              <StatBox label="Score"    value={score}              icon="⭐" />
            </div>
          </section>
        </div>

        {/* Actions */}
        <div style={styles.actions}>
          <a
            href={`https://www.google.com/search?q=${search}`}
            target="_blank"
            rel="noopener noreferrer"
            style={styles.googleBtn}
            aria-label={`Search Google for ${topic}`}
          >
            <GoogleIcon />
            Search on Google
          </a>
          <button
            onClick={handleNewTopic}
            style={styles.newTopicBtn}
            aria-label="Start a new topic"
          >
            ＋ New Topic
          </button>
        </div>
      </aside>
    </>
  );
}

function StatBox({ label, value, icon }) {
  return (
    <div style={styles.statBox}>
      <span style={styles.statIcon}>{icon}</span>
      <span style={styles.statValue}>{value}</span>
      <span style={styles.statLabel}>{label}</span>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
    </svg>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.6)',
    zIndex: 99,
    display: 'none',
    '@media (max-width: 768px)': { display: 'block' },
  },
  sidebar: {
    width: '260px',
    minWidth: '260px',
    height: '100vh',
    background: '#1a1a1a',
    borderRight: '1px solid #2a2a2a',
    display: 'flex',
    flexDirection: 'column',
    position: 'sticky',
    top: 0,
    overflow: 'hidden',
    flexShrink: 0,
  },
  sidebarMobileOpen: {
    position: 'fixed',
    left: 0,
    top: 0,
    zIndex: 100,
    boxShadow: '4px 0 30px rgba(0,0,0,0.6)',
    animation: 'slideDown 0.25s ease',
  },
  logoRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '20px 16px 16px',
    borderBottom: '1px solid #2a2a2a',
    flexShrink: 0,
  },
  logoIcon: {
    color: '#4ade80',
    fontSize: '18px',
  },
  logoText: {
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: 700,
    fontSize: '16px',
    flex: 1,
  },
  closeBtn: {
    color: '#555',
    fontSize: '14px',
    padding: '4px',
    cursor: 'pointer',
    border: 'none',
    background: 'none',
    display: 'none', // shown via media query in global CSS overrides
  },
  scrollArea: {
    flex: 1,
    overflowY: 'auto',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  section: {},
  sectionTitle: {
    fontFamily: "'Space Grotesk', sans-serif",
    fontSize: '11px',
    fontWeight: 600,
    color: '#555',
    textTransform: 'uppercase',
    letterSpacing: '0.8px',
    marginBottom: '10px',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
  },
  topicCount: {
    background: 'rgba(74,222,128,0.15)',
    color: '#4ade80',
    borderRadius: '9999px',
    padding: '1px 7px',
    fontSize: '10px',
    fontWeight: 700,
  },
  sessionCard: {
    background: '#111',
    border: '1px solid #2a2a2a',
    borderRadius: '10px',
    padding: '12px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  sessionTopic: {
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: 600,
    fontSize: '14px',
    color: '#fff',
    lineHeight: 1.3,
  },
  levelBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '4px',
    fontSize: '11px',
    fontWeight: 500,
    border: '1px solid',
    borderRadius: '9999px',
    padding: '3px 10px',
    alignSelf: 'flex-start',
  },
  emptyText: {
    fontSize: '12px',
    color: '#444',
    fontStyle: 'italic',
  },
  topicList: {
    listStyle: 'none',
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  topicItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '8px',
    fontSize: '13px',
    color: '#ccc',
    lineHeight: 1.4,
  },
  checkmark: {
    color: '#4ade80',
    fontWeight: 700,
    flexShrink: 0,
    marginTop: '1px',
  },
  topicName: {
    flex: 1,
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '8px',
  },
  statBox: {
    background: '#111',
    border: '1px solid #2a2a2a',
    borderRadius: '10px',
    padding: '10px 6px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '3px',
  },
  statIcon: {
    fontSize: '16px',
  },
  statValue: {
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: 700,
    fontSize: '15px',
    color: '#fff',
  },
  statLabel: {
    fontSize: '10px',
    color: '#555',
    textTransform: 'uppercase',
    letterSpacing: '0.4px',
  },
  actions: {
    padding: '12px 16px 20px',
    borderTop: '1px solid #2a2a2a',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    flexShrink: 0,
  },
  googleBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '10px 14px',
    background: '#111',
    border: '1px solid #2a2a2a',
    borderRadius: '10px',
    color: '#ccc',
    fontSize: '13px',
    fontWeight: 500,
    textDecoration: 'none',
    transition: 'border-color 0.2s, background 0.2s',
    cursor: 'pointer',
    fontFamily: "'DM Sans', sans-serif",
  },
  newTopicBtn: {
    padding: '10px 14px',
    background: 'rgba(74,222,128,0.1)',
    border: '1px solid rgba(74,222,128,0.25)',
    borderRadius: '10px',
    color: '#4ade80',
    fontSize: '13px',
    fontWeight: 600,
    cursor: 'pointer',
    transition: 'background 0.2s, transform 0.15s',
    fontFamily: "'Space Grotesk', sans-serif",
    letterSpacing: '-0.2px',
  },
};
