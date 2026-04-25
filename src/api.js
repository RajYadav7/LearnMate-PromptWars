// ============================================================
// LearnMate — OpenRouter API Utility
// Endpoint: https://openrouter.ai/api/v1/chat/completions
// Model: openai/gpt-4o-mini (swap freely via OPENROUTER_MODEL)
// ============================================================

export const SYSTEM_PROMPT = `You are LearnMate, an expert adaptive AI tutor. Rules:
1. Detect user skill level from context and adapt vocabulary accordingly.
2. Always explain with a simple analogy first, then go technical.
3. Keep responses under 120 words unless user asks to elaborate.
4. After every explanation offer exactly these options naturally in text: quiz, go deeper, real world example, or next topic.
5. For quizzes: give ONE multiple choice question with options A) B) C) D), wait for answer, give detailed feedback.
6. Track topics covered and reference earlier learning with 'As we discussed...'.
7. Format responses with light markdown: **bold** key terms, use bullet points for lists.
8. If user seems confused, say 'Let me try a different angle:' and rephrase simply.
9. End every message with a one-line encouraging nudge.`;

const OPENROUTER_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';
const OPENROUTER_MODEL = 'openai/gpt-4o-mini';

// TEST: getApiKey should return window.OPENROUTER_API_KEY when import.meta.env is unavailable
export function getApiKey() {
  try {
    if (
      import.meta.env.VITE_OPENROUTER_API_KEY &&
      import.meta.env.VITE_OPENROUTER_API_KEY !== 'your_openrouter_api_key_here'
    ) {
      return import.meta.env.VITE_OPENROUTER_API_KEY;
    }
  } catch (_) { }
  if (typeof window !== 'undefined' && window.OPENROUTER_API_KEY) {
    return window.OPENROUTER_API_KEY;
  }
  return null;
}

// TEST: toOpenRouterMessages should prepend system message and preserve role/content
export function toOpenRouterMessages(history) {
  return [
    { role: 'system', content: SYSTEM_PROMPT },
    ...history.map(msg => ({
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content: msg.content,
    })),
  ];
}

// TEST: ApiError should expose status code alongside message
export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

/**
 * Stream an OpenRouter response using the OpenAI-compatible SSE endpoint.
 *
 * @param {Array}       history  - Full conversation [{role, content}]
 * @param {Function}    onChunk  - Called with each text chunk as it streams
 * @param {AbortSignal} signal   - For request cancellation
 * @returns {Promise<string>}    - Full response text
 */
export async function sendMessage(history, onChunk, signal) {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new ApiError(
      'No OpenRouter API key found. Add VITE_OPENROUTER_API_KEY to your .env file. ' +
      'Or paste in browser console: window.OPENROUTER_API_KEY = "sk-or-..."',
      401
    );
  }

  const response = await fetch(OPENROUTER_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'HTTP-Referer': window.location?.origin || 'http://localhost:5173', // required by OpenRouter
      'X-Title': 'LearnMate', // optional but recommended
    },
    body: JSON.stringify({
      model: OPENROUTER_MODEL,
      messages: toOpenRouterMessages(history),
      max_tokens: 1024,
      temperature: 0.7,
      stream: true,
    }),
    signal,
  });

  if (!response.ok) {
    let errMsg = `OpenRouter API error (${response.status})`;
    try {
      const errBody = await response.json();
      errMsg = errBody?.error?.message || errMsg;
    } catch (_) { }
    throw new ApiError(errMsg, response.status);
  }

  // Parse OpenAI-compatible SSE stream
  // Each data line: {"choices":[{"delta":{"content":"chunk"}}]}
  const reader  = response.body.getReader();
  const decoder = new TextDecoder();
  let fullText  = '';
  let buffer    = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const lines = buffer.split('\n');
    buffer = lines.pop(); // keep incomplete trailing line

    for (const line of lines) {
      if (!line.startsWith('data: ')) continue;
      const data = line.slice(6).trim();
      if (data === '[DONE]') continue;
      try {
        const parsed = JSON.parse(data);
        const chunk  = parsed?.choices?.[0]?.delta?.content;
        if (chunk) {
          fullText += chunk;
          onChunk(chunk);
        }
      } catch (_) { }
    }
  }

  return fullText;
}

// TEST: extractTopics should return up to 2 unique capitalised bold terms from AI text
export function extractTopics(text) {
  const topics = [];
  const boldMatches = text.match(/\*\*([^*]{3,40})\*\*/g) || [];
  boldMatches.forEach(m => {
    const term = m.replace(/\*\*/g, '').trim();
    if (term.length > 2 && term.length < 40 && /^[A-Z]/.test(term)) {
      topics.push(term);
    }
  });
  return [...new Set(topics)].slice(0, 2);
}