// Google Gemini API (free tier). Needs your own key in .env
const BASE = (process.env.GEMINI_BASE || 'https://generativelanguage.googleapis.com/v1beta').replace(/\/+$/, '');
const CHAT = (process.env.CHAT_MODEL || 'gemini-3.5-flash-lite').trim();
const EMBED = (process.env.EMBED_MODEL || 'gemini-embedding-001').trim();
const TIMEOUT_MS = 45000;

function parseErrorBody(raw, status) {
  try {
    const parsed = JSON.parse(raw);
    const msg = parsed?.error?.message;
    if (msg) return msg;
  } catch {
    // non-JSON response body
  }
  return raw ? raw.slice(0, 240) : `HTTP ${status}`;
}

async function call(model, method, body) {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key || key === 'paste_your_key_here') {
    const err = new Error('Add a valid GEMINI_API_KEY to the .env file and restart.');
    err.status = 400;
    throw err;
  }
  let res;
  try {
    res = await fetch(`${BASE}/models/${model}:${method}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (cause) {
    if (cause?.name === 'TimeoutError' || cause?.name === 'AbortError') {
      const err = new Error('The AI service took too long to respond. Please try again.');
      err.status = 504;
      throw err;
    }
    const err = new Error('Could not connect to the Gemini API. Check your internet connection.');
    err.status = 502;
    throw err;
  }
  if (res.status === 429) {
    const err = new Error('Free limit reached. Wait a moment and try again.');
    err.status = 429;
    throw err;
  }
  if (!res.ok) {
    const detail = parseErrorBody(await res.text(), res.status);
    let hint = '';
    if (res.status === 401 || res.status === 403) hint = ' Check GEMINI_API_KEY permissions in Google AI Studio.';
    else if (res.status === 404) hint = ` Model "${model}" was not found. Check CHAT_MODEL / EMBED_MODEL in .env.`;
    const err = new Error(`Gemini error ${res.status}: ${detail}${hint}`);
    err.status = res.status >= 400 && res.status < 500 ? 400 : 502;
    throw err;
  }
  return res.json();
}
export async function chat(system, user, schema) {
  const data = await call(CHAT, 'generateContent', {
    systemInstruction: { parts: [{ text: system }] },
    contents: [{ role: 'user', parts: [{ text: user }] }],
    ...(schema && { generationConfig: { responseMimeType: 'application/json', responseJsonSchema: schema } }),
  });
  const text = data?.candidates?.[0]?.content?.parts
    ?.filter((p) => !p.thought)
    .map((p) => p.text ?? '')
    .join('')
    .trim();
  if (!text) {
    const reason = data?.promptFeedback?.blockReason || data?.candidates?.[0]?.finishReason;
    const msg = reason
      ? `The AI returned no answer (${reason}). Try a different document or question.`
      : 'The AI returned no answer. Try again.';
    const err = new Error(msg);
    err.status = 502;
    throw err;
  }
  return text;
}
export async function embed(input) {
  if (!Array.isArray(input) || !input.length) return [];
  const out = [];
  for (let i = 0; i < input.length; i += 100) {
    const data = await call(EMBED, 'batchEmbedContents', {
      requests: input.slice(i, i + 100).map((text) => ({ model: `models/${EMBED}`, content: { parts: [{ text }] } })),
    });
    if (!Array.isArray(data?.embeddings)) {
      const err = new Error('The AI embedding service returned an unexpected response.');
      err.status = 502;
      throw err;
    }
    out.push(...data.embeddings.map((e) => e.values));
  }
  return out;
}
