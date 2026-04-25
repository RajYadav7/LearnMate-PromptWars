// ============================================================
// LearnMate — QuizCard Component
// Renders multiple-choice quiz with answer feedback
// ============================================================
import { useCallback } from 'react';

// TEST: QuizCard should disable all buttons after one option is selected
// TEST: QuizCard should apply green highlight on correct, red on incorrect answer
export default function QuizCard({ quiz, answered, result, onAnswer, onContinue }) {
  const { question, options } = quiz;

  const handleAnswer = useCallback((letter) => {
    if (answered) return;
    onAnswer(letter);
  }, [answered, onAnswer]);

  return (
    <div style={styles.card} aria-label="Quiz question" role="region">
      {/* Quiz badge */}
      <div style={styles.quizBadge}>
        <span aria-hidden="true">🧪</span> Quiz Time!
      </div>

      {/* Question */}
      <p style={styles.question}>{question}</p>

      {/* Options */}
      <div style={styles.options} role="group" aria-label="Answer options">
        {options.map(opt => {
          const isSelected = answered === opt.letter;
          const isCorrect  = result?.correct === opt.letter;
          const wasRight   = isSelected && result?.isCorrect;
          const wasWrong   = isSelected && !result?.isCorrect;
          const showCorrect = answered && isCorrect && !wasRight;

          return (
            <button
              key={opt.letter}
              onClick={() => handleAnswer(opt.letter)}
              disabled={!!answered}
              aria-pressed={isSelected}
              aria-label={`Option ${opt.letter}: ${opt.text}`}
              style={{
                ...styles.option,
                ...(isSelected ? styles.optionSelected : {}),
                ...(wasRight   ? styles.optionCorrect  : {}),
                ...(wasWrong   ? styles.optionWrong    : {}),
                ...(showCorrect ? styles.optionCorrect : {}),
              }}
            >
              <span style={{
                ...styles.optLetter,
                ...(wasRight || showCorrect ? styles.optLetterCorrect : {}),
                ...(wasWrong ? styles.optLetterWrong : {}),
              }}>
                {opt.letter}
              </span>
              <span style={styles.optText}>{opt.text}</span>
              {wasRight   && <span style={styles.icon} aria-label="Correct">✅</span>}
              {wasWrong   && <span style={styles.icon} aria-label="Incorrect">❌</span>}
              {showCorrect && <span style={styles.icon} aria-label="Correct answer">✅</span>}
            </button>
          );
        })}
      </div>

      {/* Feedback after answering */}
      {answered && result && (
        <div
          style={{
            ...styles.feedback,
            ...(result.isCorrect ? styles.feedbackCorrect : styles.feedbackWrong),
          }}
          className="slide-up"
          role="alert"
        >
          <strong>{result.isCorrect ? '🎉 Correct!' : '❌ Not quite!'}</strong>
          {result.explanation && (
            <p style={styles.explanation}>{result.explanation}</p>
          )}
        </div>
      )}

      {/* Continue button */}
      {answered && (
        <button
          onClick={onContinue}
          style={styles.continueBtn}
          className="slide-up"
          aria-label="Continue learning"
        >
          Continue Learning →
        </button>
      )}
    </div>
  );
}

const styles = {
  card: {
    background: 'linear-gradient(135deg, rgba(74,222,128,0.06), rgba(74,222,128,0.02))',
    border: '1.5px solid rgba(74,222,128,0.25)',
    borderRadius: '14px',
    padding: '18px',
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
  },
  quizBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    background: 'rgba(74,222,128,0.12)',
    color: '#4ade80',
    borderRadius: '9999px',
    padding: '4px 12px',
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.5px',
    textTransform: 'uppercase',
    alignSelf: 'flex-start',
    fontFamily: "'Space Grotesk', sans-serif",
  },
  question: {
    fontFamily: "'Space Grotesk', sans-serif",
    fontWeight: 600,
    fontSize: '15px',
    color: '#fff',
    lineHeight: 1.4,
  },
  options: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  option: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '11px 14px',
    background: '#111',
    border: '1.5px solid #2a2a2a',
    borderRadius: '10px',
    cursor: 'pointer',
    textAlign: 'left',
    transition: 'border-color 0.18s, background 0.18s, transform 0.15s',
    color: '#ccc',
    fontSize: '14px',
    fontFamily: "'DM Sans', sans-serif",
    width: '100%',
  },
  optionSelected: {
    borderColor: '#555',
    background: '#1a1a1a',
  },
  optionCorrect: {
    borderColor: '#4ade80',
    background: 'rgba(74,222,128,0.1)',
    color: '#fff',
  },
  optionWrong: {
    borderColor: '#f87171',
    background: 'rgba(248,113,113,0.1)',
    color: '#fca5a5',
  },
  optLetter: {
    flexShrink: 0,
    width: '26px',
    height: '26px',
    borderRadius: '50%',
    background: '#2a2a2a',
    color: '#888',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '12px',
    fontWeight: 700,
    fontFamily: "'Space Grotesk', sans-serif",
    transition: 'background 0.18s, color 0.18s',
  },
  optLetterCorrect: {
    background: '#4ade80',
    color: '#0a0a0a',
  },
  optLetterWrong: {
    background: '#f87171',
    color: '#fff',
  },
  optText: {
    flex: 1,
    lineHeight: 1.4,
  },
  icon: {
    fontSize: '16px',
    flexShrink: 0,
  },
  feedback: {
    borderRadius: '10px',
    padding: '12px 14px',
    fontSize: '14px',
    lineHeight: 1.5,
  },
  feedbackCorrect: {
    background: 'rgba(74,222,128,0.1)',
    border: '1px solid rgba(74,222,128,0.25)',
    color: '#a7f3d0',
  },
  feedbackWrong: {
    background: 'rgba(248,113,113,0.1)',
    border: '1px solid rgba(248,113,113,0.25)',
    color: '#fca5a5',
  },
  explanation: {
    marginTop: '6px',
    fontSize: '13px',
    color: '#ccc',
    lineHeight: 1.5,
  },
  continueBtn: {
    alignSelf: 'flex-end',
    padding: '9px 18px',
    background: 'linear-gradient(135deg, #4ade80, #22c55e)',
    color: '#0a0a0a',
    borderRadius: '9999px',
    fontSize: '13px',
    fontWeight: 700,
    cursor: 'pointer',
    fontFamily: "'Space Grotesk', sans-serif",
    border: 'none',
    transition: 'transform 0.15s, box-shadow 0.15s',
    boxShadow: '0 2px 12px rgba(74,222,128,0.3)',
    letterSpacing: '-0.2px',
  },
};
