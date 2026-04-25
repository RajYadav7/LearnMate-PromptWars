// ============================================================
// LearnMate — MessageBubble Component
// Renders AI and user messages with markdown support and quiz detection
// ============================================================
import { useMemo } from 'react';
import QuizCard from './QuizCard.jsx';

// TEST: parseMarkdown should convert **bold** to <strong>, bullets to <li>
export function parseMarkdown(text) {
  if (!text) return '';
  let html = text
    // Bold
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    // Italic
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    // Inline code
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    // Newlines to <br>
    .replace(/\n/g, '<br/>');

  // Convert bullet lists
  html = html.replace(/((?:• .+?(?:<br\/>|$))+)/g, (match) => {
    const items = match
      .split('<br/>')
      .filter(l => l.trim().startsWith('•'))
      .map(l => `<li>${l.replace(/^• /, '').trim()}</li>`)
      .join('');
    return `<ul>${items}</ul>`;
  });

  // Convert dash lists
  html = html.replace(/((?:- .+?(?:<br\/>|$))+)/g, (match) => {
    const items = match
      .split('<br/>')
      .filter(l => l.trim().startsWith('-'))
      .map(l => `<li>${l.replace(/^- /, '').trim()}</li>`)
      .join('');
    return `<ul>${items}</ul>`;
  });

  return html;
}

// TEST: detectQuiz should return quiz data when text contains A) B) C) D) options
export function detectQuiz(text) {
  const lines = text.split('\n');
  const questionIdx = lines.findIndex(l =>
    /^[A-D]\)/.test(l.trim()) || /^[A-D]\. /.test(l.trim())
  );
  if (questionIdx === -1) return null;

  // Find the question text (last non-empty line before options)
  const before = lines.slice(0, questionIdx).filter(l => l.trim());
  const questionLine = before[before.length - 1] || '';

  const optionLines = lines.slice(questionIdx).filter(l => /^[A-D][).]/.test(l.trim()));
  if (optionLines.length < 2) return null;

  const options = optionLines.map(l => {
    const m = l.trim().match(/^([A-D])[).]\s*(.+)/);
    return m ? { letter: m[1], text: m[2] } : null;
  }).filter(Boolean);

  return { question: questionLine, options };
}

// Quick action pills shown after every AI message
const QUICK_ACTIONS = [
  { id: 'quiz',    emoji: '🧪', label: 'Quiz Me',            msg: 'Quiz me on this topic.' },
  { id: 'deeper',  emoji: '🔬', label: 'Go Deeper',          msg: 'Go deeper into this topic.' },
  { id: 'example', emoji: '🌍', label: 'Real World Example', msg: 'Give me a real world example.' },
  { id: 'next',    emoji: '➡️', label: 'Next Topic',         msg: 'Move on to the next subtopic.' },
];

export default function MessageBubble({ message, onQuickAction, onQuizAnswer, isLast }) {
  const { role, content, isTyping, quizAnswered, quizResult } = message;
  const isAI = role === 'assistant';

  // Detect quiz in AI message
  const quizData = useMemo(() => {
    if (!isAI || !content) return null;
    return detectQuiz(content);
  }, [isAI, content]);

  const htmlContent = useMemo(() => parseMarkdown(content || ''), [content]);

  if (isTyping) {
    return (
      <div style={styles.aiRow} aria-live="polite" aria-label="AI is typing">
        <span style={styles.avatar} aria-hidden="true">🤖</span>
        <div style={styles.typingBubble}>
          <div style={styles.typingDots}>
            <span className="typing-dot" />
            <span className="typing-dot" />
            <span className="typing-dot" />
          </div>
        </div>
      </div>
    );
  }

  if (role === 'user') {
    return (
      <div style={styles.userRow} className="slide-up">
        <div style={styles.userBubble} aria-label="Your message">
          <p style={styles.userText}>{content}</p>
        </div>
      </div>
    );
  }

  // AI message
  return (
    <article style={styles.aiRow} className="slide-up" aria-label="AI response">
      <span style={styles.avatar} aria-hidden="true">🤖</span>
      <div style={styles.aiContent}>
        {/* If quiz detected, show quiz card; otherwise render markdown */}
        {quizData ? (
          <div style={styles.quizWrapper}>
            {/* Text before options */}
            <div
              className="msg-content"
              dangerouslySetInnerHTML={{ __html: parseMarkdown(
                content.split('\n').slice(0, content.split('\n').findIndex(l => /^[A-D][).]/.test(l.trim()))).join('\n')
              )}}
            />
            <QuizCard
              quiz={quizData}
              answered={quizAnswered}
              result={quizResult}
              onAnswer={(letter) => onQuizAnswer(message.id, letter)}
              onContinue={() => onQuickAction('Move on to the next subtopic.')}
            />
          </div>
        ) : (
          <div
            className="msg-content"
            dangerouslySetInnerHTML={{ __html: htmlContent }}
            aria-label="Message content"
          />
        )}

        {/* Quick action pills — only on last AI message, and not while typing */}
        {isLast && !quizData && (
          <div style={styles.pillsRow} role="group" aria-label="Quick actions">
            {QUICK_ACTIONS.map(a => (
              <button
                key={a.id}
                onClick={() => onQuickAction(a.msg)}
                style={styles.pill}
                aria-label={a.label}
              >
                <span aria-hidden="true">{a.emoji}</span> {a.label}
              </button>
            ))}
          </div>
        )}
      </div>
    </article>
  );
}

const styles = {
  userRow: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginBottom: '16px',
  },
  userBubble: {
    maxWidth: '72%',
    background: 'linear-gradient(135deg, #1e3a2a, #163020)',
    border: '1px solid rgba(74,222,128,0.2)',
    borderRadius: '16px 16px 4px 16px',
    padding: '12px 16px',
  },
  userText: {
    color: '#e2fced',
    fontSize: '14px',
    lineHeight: 1.6,
    margin: 0,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-word',
  },
  aiRow: {
    display: 'flex',
    gap: '12px',
    alignItems: 'flex-start',
    marginBottom: '20px',
  },
  avatar: {
    fontSize: '22px',
    flexShrink: 0,
    marginTop: '2px',
    lineHeight: 1,
  },
  aiContent: {
    flex: 1,
    background: '#1a1a1a',
    border: '1px solid #2a2a2a',
    borderLeft: '3px solid #4ade80',
    borderRadius: '4px 16px 16px 16px',
    padding: '14px 16px',
    minWidth: 0,
  },
  quizWrapper: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  typingBubble: {
    background: '#1a1a1a',
    border: '1px solid #2a2a2a',
    borderLeft: '3px solid #4ade80',
    borderRadius: '4px 16px 16px 16px',
    padding: '16px 20px',
  },
  typingDots: {
    display: 'flex',
    gap: '5px',
    alignItems: 'center',
    height: '18px',
  },
  pillsRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '7px',
    marginTop: '14px',
  },
  pill: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    padding: '6px 13px',
    background: 'transparent',
    border: '1px solid #2a2a2a',
    borderRadius: '9999px',
    color: '#888',
    fontSize: '12px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'border-color 0.18s, color 0.18s, background 0.18s, transform 0.15s',
    fontFamily: "'DM Sans', sans-serif",
    whiteSpace: 'nowrap',
  },
};
