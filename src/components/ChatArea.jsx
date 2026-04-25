// ============================================================
// LearnMate — ChatArea Component (Main Learning Interface)
// ============================================================
import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import MessageBubble from './MessageBubble.jsx';
import { sendMessage, ApiError, extractTopics } from '../api.js';

// Virtualize: only render last N messages when list is long
const VIRTUAL_THRESHOLD = 50;
const VIRTUAL_WINDOW    = 40;

// TEST: getLevelColor should return correct color string for each level
function getLevelColor(level) {
  const map = { beginner: '#86efac', intermediate: '#fbbf24', advanced: '#f87171' };
  return map[level] || '#86efac';
}

// TEST: extractTopics should detect new subtopics from AI text heuristically
// (moved to api.js to avoid Vite Fast Refresh incompatibility with named exports in component files)

// TEST: buildInitialMessage should format topic + level into a clear opening prompt
function buildInitialMessage(topic, level) {
  return `I want to learn about "${topic}". My skill level is ${level}. Please give me an introduction.`;
}

export default function ChatArea({
  session, messages, setMessages,
  stats, setStats, topicsCovered, setTopicsCovered,
  onOpenSidebar,
}) {
  const { topic, level } = session;
  const [input, setInput]         = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError]         = useState(null);
  const chatEndRef                = useRef(null);
  const inputRef                  = useRef(null);
  const abortRef                  = useRef(null);
  const hasInitRef                = useRef(false);

  const levelColor = getLevelColor(level);

  // Progress: percentage of quick actions used (proxy for depth)
  const progress = useMemo(() => {
    const aiCount = messages.filter(m => m.role === 'assistant').length;
    return Math.min(100, Math.round((aiCount / 10) * 100));
  }, [messages]);

  // Auto-scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Focus input on mount
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Send initial greeting from AI when session starts
  useEffect(() => {
    if (hasInitRef.current || messages.length > 0) return;
    hasInitRef.current = true;
    const initMsg = buildInitialMessage(topic, level);
    doSend(initMsg, []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Virtualise long chat lists
  const visibleMessages = useMemo(() => {
    if (messages.length <= VIRTUAL_THRESHOLD) return messages;
    return messages.slice(-VIRTUAL_WINDOW);
  }, [messages]);

  // Core send function
  const doSend = useCallback(async (text, existingHistory) => {
    setError(null);
    const userMsg = { id: Date.now(), role: 'user', content: text };
    const typingMsg = { id: Date.now() + 1, role: 'assistant', content: '', isTyping: true };

    const history = existingHistory ?? messages;
    const nextHistory = [...history, userMsg];

    setMessages(prev => [...prev, userMsg, typingMsg]);
    setStats(s => ({ ...s, messageCount: s.messageCount + 1 }));
    setIsLoading(true);

    // Abort any in-flight request
    abortRef.current?.abort();
    abortRef.current = new AbortController();

    let accumulated = '';

    try {
      await sendMessage(
        nextHistory,
        (chunk) => {
          accumulated += chunk;
          setMessages(prev => prev.map(m =>
            m.id === typingMsg.id ? { ...m, content: accumulated } : m
          ));
        },
        abortRef.current.signal,
      );

      // Extract topics from response
      const newTopics = extractTopics(accumulated);
      if (newTopics.length) {
        setTopicsCovered(prev => {
          const merged = [...prev, ...newTopics.filter(t => !prev.includes(t))];
          return merged;
        });
      }

      // Finalise message
      const finalMsg = {
        id: typingMsg.id,
        role: 'assistant',
        content: accumulated,
        isTyping: false,
      };
      setMessages(prev => prev.map(m => m.id === typingMsg.id ? finalMsg : m));
      setStats(s => ({ ...s, messageCount: s.messageCount + 1 }));

    } catch (err) {
      if (err.name === 'AbortError') return;
      setMessages(prev => prev.filter(m => !m.isTyping));
      setError(err instanceof ApiError ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [messages, setMessages, setStats, setTopicsCovered]);

  const handleSend = useCallback(() => {
    const text = input.trim();
    if (!text || isLoading) return;
    setInput('');
    doSend(text, messages);
  }, [input, isLoading, doSend, messages]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
    if (e.key === 'Escape') {
      abortRef.current?.abort();
      setIsLoading(false);
    }
  }, [handleSend]);

  const handleQuickAction = useCallback((msg) => {
    if (isLoading) return;
    doSend(msg, messages);
  }, [isLoading, doSend, messages]);

  // Quiz answer handler
  const handleQuizAnswer = useCallback((msgId, selectedLetter) => {
    // Determine correctness heuristically: first option is often correct in simple quizzes
    // Real check: look for "correct answer" in upcoming AI message — for now mark and ask AI
    setMessages(prev => prev.map(m =>
      m.id === msgId
        ? { ...m, quizAnswered: selectedLetter, quizResult: { correct: 'A', isCorrect: selectedLetter === 'A', explanation: 'Let me give you feedback on that...' } }
        : m
    ));
    setStats(s => ({ ...s, quizzesTaken: s.quizzesTaken + 1 }));

    // Send answer to AI for real feedback
    const followUp = `My answer is ${selectedLetter}. Is that correct? Please give detailed feedback.`;
    setTimeout(() => doSend(followUp, messages), 300);
  }, [messages, setMessages, setStats, doSend]);

  return (
    <div style={styles.wrapper}>
      {/* Top bar */}
      <header style={styles.topBar} aria-label="Chat session header">
        {/* Mobile sidebar button */}
        <button
          onClick={onOpenSidebar}
          style={styles.menuBtn}
          aria-label="Open sidebar"
          className="mobile-menu-btn"
        >
          ☰
        </button>

        <div style={styles.topBarLeft}>
          <h1 style={styles.topicTitle}>{topic}</h1>
          <span style={{ ...styles.levelChip, color: levelColor, borderColor: levelColor + '55' }}>
            {level}
          </span>
        </div>

        {/* Progress bar */}
        <div style={styles.progressWrap} aria-label={`Progress: ${progress}%`} role="progressbar"
             aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <div style={styles.progressTrack}>
            <div style={{ ...styles.progressFill, width: `${progress}%` }} />
          </div>
          <span style={styles.progressLabel}>{progress}%</span>
        </div>
      </header>

      {/* Messages */}
      <main style={styles.messagesArea} aria-label="Chat messages" aria-live="polite">
        {messages.length <= VIRTUAL_THRESHOLD ? null : (
          <div style={styles.virtualisedNote}>
            Showing latest {VIRTUAL_WINDOW} of {messages.length} messages
          </div>
        )}

        {visibleMessages.map((msg, idx) => (
          <MessageBubble
            key={msg.id}
            message={msg}
            onQuickAction={handleQuickAction}
            onQuizAnswer={handleQuizAnswer}
            isLast={idx === visibleMessages.length - 1 && msg.role === 'assistant'}
          />
        ))}

        {/* Error card */}
        {error && (
          <div style={styles.errorCard} className="slide-up" role="alert">
            <span style={styles.errorIcon}>⚠️</span>
            <div style={styles.errorBody}>
              <p style={styles.errorTitle}>Oops, something went wrong</p>
              <p style={styles.errorMsg}>{error}</p>
            </div>
            <button
              onClick={() => { setError(null); handleSend(); }}
              style={styles.retryBtn}
              aria-label="Retry last message"
            >
              Retry
            </button>
          </div>
        )}

        <div ref={chatEndRef} aria-hidden="true" />
      </main>

      {/* Input bar */}
      <footer style={styles.inputBar} aria-label="Message input area">
        <textarea
          ref={inputRef}
          id="chat-input"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything… (Enter to send, Shift+Enter for new line)"
          style={styles.textarea}
          rows={1}
          aria-label="Type your message"
          disabled={isLoading}
          maxLength={2000}
        />
        <button
          id="send-btn"
          onClick={handleSend}
          disabled={!input.trim() || isLoading}
          style={{
            ...styles.sendBtn,
            ...(!input.trim() || isLoading ? styles.sendBtnDisabled : {}),
          }}
          aria-label="Send message"
        >
          {isLoading ? <Spinner /> : '↑'}
        </button>
      </footer>
    </div>
  );
}

function Spinner() {
  return (
    <span style={{ display: 'inline-block', animation: 'spin 0.7s linear infinite', fontSize: '16px' }}>
      ⟳
    </span>
  );
}

const styles = {
  wrapper: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    minWidth: 0,
    background: '#111111',
    backgroundImage: 'linear-gradient(rgba(74,222,128,0.02) 1px, transparent 1px), linear-gradient(90deg, rgba(74,222,128,0.02) 1px, transparent 1px)',
    backgroundSize: '40px 40px',
  },
  topBar: {
    padding: '14px 20px',
    borderBottom: '1px solid #2a2a2a',
    background: 'rgba(26,26,26,0.95)',
    backdropFilter: 'blur(10px)',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    flexShrink: 0,
    flexWrap: 'wrap',
  },
  menuBtn: {
    display: 'none', // shown on mobile
    fontSize: '20px',
    color: '#888',
    cursor: 'pointer',
    padding: '4px 8px',
    border: 'none',
    background: 'none',
    borderRadius: '6px',
  },
  topBarLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    flex: 1,
    minWidth: 0,
  },
  topicTitle: {
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: 700,
    fontSize: '17px',
    color: '#fff',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  levelChip: {
    fontSize: '11px',
    fontWeight: 600,
    border: '1px solid',
    borderRadius: '9999px',
    padding: '2px 10px',
    textTransform: 'capitalize',
    flexShrink: 0,
  },
  progressWrap: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    flexShrink: 0,
  },
  progressTrack: {
    width: '80px',
    height: '4px',
    background: '#2a2a2a',
    borderRadius: '9999px',
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #4ade80, #22c55e)',
    borderRadius: '9999px',
    transition: 'width 0.5s ease',
  },
  progressLabel: {
    fontSize: '11px',
    color: '#555',
    minWidth: '28px',
  },
  messagesArea: {
    flex: 1,
    overflowY: 'auto',
    padding: '24px 20px',
    display: 'flex',
    flexDirection: 'column',
  },
  virtualisedNote: {
    textAlign: 'center',
    fontSize: '12px',
    color: '#444',
    padding: '8px',
    marginBottom: '16px',
    background: '#1a1a1a',
    borderRadius: '8px',
    border: '1px solid #2a2a2a',
  },
  errorCard: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    background: 'rgba(248,113,113,0.08)',
    border: '1px solid rgba(248,113,113,0.25)',
    borderRadius: '12px',
    padding: '14px 16px',
    marginBottom: '16px',
  },
  errorIcon: {
    fontSize: '20px',
    flexShrink: 0,
  },
  errorBody: {
    flex: 1,
  },
  errorTitle: {
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: 600,
    fontSize: '14px',
    color: '#f87171',
    marginBottom: '4px',
  },
  errorMsg: {
    fontSize: '13px',
    color: '#fca5a5',
    lineHeight: 1.5,
  },
  retryBtn: {
    padding: '7px 14px',
    background: 'rgba(248,113,113,0.15)',
    border: '1px solid rgba(248,113,113,0.3)',
    borderRadius: '8px',
    color: '#f87171',
    fontSize: '12px',
    fontWeight: 600,
    cursor: 'pointer',
    flexShrink: 0,
    fontFamily: "'Space Grotesk', sans-serif",
  },
  inputBar: {
    padding: '12px 16px',
    borderTop: '1px solid #2a2a2a',
    background: 'rgba(26,26,26,0.98)',
    display: 'flex',
    gap: '10px',
    alignItems: 'flex-end',
    flexShrink: 0,
  },
  textarea: {
    flex: 1,
    padding: '12px 14px',
    background: '#111',
    border: '1.5px solid #2a2a2a',
    borderRadius: '12px',
    color: '#fff',
    fontSize: '14px',
    resize: 'none',
    outline: 'none',
    fontFamily: "'DM Sans', sans-serif",
    lineHeight: 1.5,
    maxHeight: '140px',
    overflowY: 'auto',
    transition: 'border-color 0.2s',
    minHeight: '44px',
  },
  sendBtn: {
    width: '44px',
    height: '44px',
    borderRadius: '12px',
    background: 'linear-gradient(135deg, #4ade80, #22c55e)',
    color: '#0a0a0a',
    fontSize: '18px',
    fontWeight: 700,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    flexShrink: 0,
    transition: 'opacity 0.2s, transform 0.15s',
    boxShadow: '0 2px 12px rgba(74,222,128,0.3)',
    border: 'none',
  },
  sendBtnDisabled: {
    opacity: 0.35,
    cursor: 'not-allowed',
    boxShadow: 'none',
    background: '#2a2a2a',
    color: '#555',
  },
};
