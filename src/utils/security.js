/**
 * Utilitários centrais de segurança do cliente (Grupo 39)
 *
 * - Sanitização e validação de inputs do utilizador (anti-XSS, limites de tamanho, esquemas de URL seguros)
 * - Rate limiting em janela deslizante para proteger chamadas de API contra spam/rajadas
 *
 * Nota: Para proteção real contra DDoS/força bruta, o rate limiting e a autorização
 * (RLS / Edge Functions) devem ser também aplicados no servidor (Supabase).
 */

const CONTROL_CHARS_RE = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g;
const HTML_TAG_RE = /<[^>]*>/g;
const SCRIPT_BLOCK_RE = /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi;
const DANGEROUS_SCHEME_RE = /\b(?:javascript|vbscript|data)\s*:/gi;

export function sanitizeText(value, { maxLength = 200, allowNewlines = false } = {}) {
  let text = String(value ?? '');
  text = text.replace(CONTROL_CHARS_RE, '');
  text = text.replace(SCRIPT_BLOCK_RE, '');
  text = text.replace(HTML_TAG_RE, '');
  text = text.replace(DANGEROUS_SCHEME_RE, '');
  text = allowNewlines
    ? text.replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n')
    : text.replace(/\s+/g, ' ');
  return text.trim().slice(0, maxLength);
}

export function sanitizeName(value, maxLength = 80) {
  const cleaned = sanitizeText(value, { maxLength });
  return cleaned.replace(/[^a-zA-ZÀ-ÿ\s'.,-]/g, '').trim().slice(0, maxLength);
}

export function sanitizeEmail(value, maxLength = 120) {
  return sanitizeText(value, { maxLength }).toLowerCase().replace(/\s+/g, '');
}

export function isValidEmail(value) {
  const email = sanitizeEmail(value);
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function sanitizePhone(value, maxLength = 20) {
  return String(value ?? '').replace(/[^\d+\s-]/g, '').trim().slice(0, maxLength);
}

export function isValidPhonePt(value) {
  const digits = String(value ?? '').replace(/\D/g, '');
  return digits.length >= 9 && digits.length <= 15;
}

export function sanitizePostalCode(value) {
  const digits = String(value ?? '').replace(/\D/g, '').slice(0, 7);
  return digits.length > 4 ? `${digits.slice(0, 4)}-${digits.slice(4)}` : digits;
}

export function isValidPostalCodePt(value) {
  return /^\d{4}-\d{3}$/.test(String(value ?? '').trim());
}

export function sanitizeUrl(value) {
  const raw = String(value ?? '').trim();
  if (!raw) return '';
  if (raw.startsWith('data:image/')) return raw; // permite uploads locais base64 de imagem
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch (_) {
    return '';
  }
}

export function sanitizePositiveNumber(value, fallback = 0) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return fallback;
  return num;
}

// =============================================================================
// RATE LIMITER (Sliding Window · Cliente)
// =============================================================================

export const RATE_LIMIT_RULES = {
  authLogin: { maxRequests: 5, windowMs: 60_000 },       // máx. 5 tentativas / min
  alertsFetch: { maxRequests: 20, windowMs: 60_000 },    // máx. 20 / min
  storeSync: { maxRequests: 15, windowMs: 60_000 },      // máx. 15 / min
  storeOrder: { maxRequests: 4, windowMs: 60_000 },      // máx. 4 encomendas / min
  matchesFetch: { maxRequests: 20, windowMs: 60_000 },   // máx. 20 / min
  standingsFetch: { maxRequests: 15, windowMs: 60_000 }, // máx. 15 / min
  squadFetch: { maxRequests: 12, windowMs: 60_000 },     // máx. 12 / min
  pushRegister: { maxRequests: 5, windowMs: 60_000 },    // máx. 5 / min
};

const requestBuckets = new Map();

function pruneOldTimestamps(timestamps, now, windowMs) {
  const cutoff = now - windowMs;
  while (timestamps.length > 0 && timestamps[0] <= cutoff) {
    timestamps.shift();
  }
}

export function checkRateLimit(routeKey, rule = { maxRequests: 15, windowMs: 60_000 }) {
  const now = Date.now();
  const maxRequests = Math.max(1, rule.maxRequests || 15);
  const windowMs = Math.max(1_000, rule.windowMs || 60_000);

  let bucket = requestBuckets.get(routeKey);
  if (!bucket) {
    bucket = [];
    requestBuckets.set(routeKey, bucket);
  }

  pruneOldTimestamps(bucket, now, windowMs);

  if (bucket.length >= maxRequests) {
    const oldest = bucket[0];
    const retryAfterMs = Math.max(0, windowMs - (now - oldest));
    return {
      allowed: false,
      retryAfterMs,
      remaining: 0,
    };
  }

  bucket.push(now);
  return {
    allowed: true,
    retryAfterMs: 0,
    remaining: Math.max(0, maxRequests - bucket.length),
  };
}

export function assertRateLimit(routeKey, rule) {
  const result = checkRateLimit(routeKey, rule);
  if (!result.allowed) {
    const seconds = Math.max(1, Math.ceil(result.retryAfterMs / 1000));
    const err = new Error(
      `Demasiados pedidos seguidos. Tenta novamente dentro de ${seconds} segundo${seconds > 1 ? 's' : ''}.`
    );
    err.code = 'RATE_LIMITED';
    err.retryAfterMs = result.retryAfterMs;
    throw err;
  }
  return result;
}

export function resetRateLimit(routeKey) {
  if (routeKey) {
    requestBuckets.delete(routeKey);
  } else {
    requestBuckets.clear();
  }
}
