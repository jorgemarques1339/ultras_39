import {
  sanitizePhone,
  sanitizeText,
  assertRateLimit,
  checkRateLimit,
  RATE_LIMIT_RULES,
} from '../utils/security';

/**
 * Configuração da Base de Dados Supabase (Grupo 39)
 *
 * Lê preferencialmente de variáveis de ambiente EXPO_PUBLIC_*.
 * Nota: chaves privadas (service_role, OpenAI, etc.) NUNCA devem estar no cliente —
 * apenas no servidor (Supabase Edge Functions / Secrets).
 */
export const SUPABASE_URL =
  process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://hhmjagzoahlwuodoykyr.supabase.co';
export const SUPABASE_ANON_KEY =
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_-bBSLtZkiL_lwZgyYA8D5g_UXRH14KH';

export function isSupabaseConfigured() {
  return Boolean(
    SUPABASE_URL &&
    SUPABASE_ANON_KEY &&
    SUPABASE_URL.startsWith('https://')
  );
}

/**
 * Autentica um sócio via RPC segura `login_socio(p_identificador, p_password)`
 * usando o número de telefone e password da tabela `socios`.
 * Devolve apenas: nome, num_socio_39 e pagamento (validade).
 */
export async function loginSocioWithPhone(phone, password) {
  if (!isSupabaseConfigured()) {
    return { configured: false };
  }

  assertRateLimit('auth:login', RATE_LIMIT_RULES.authLogin);

  const cleanPhone = sanitizePhone(phone).replace(/\s+/g, '').trim();
  const cleanPass = sanitizeText(password, { maxLength: 128 });

  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/login_socio`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
    },
    body: JSON.stringify({
      p_identificador: cleanPhone,
      p_password: cleanPass,
    }),
  });

  if (!response.ok) {
    throw new Error(`Erro HTTP ${response.status} ao contactar a base de dados.`);
  }

  const rows = await response.json();
  const socio = Array.isArray(rows) ? rows[0] : rows;

  if (!socio || !socio.nome) {
    return { configured: true, user: null };
  }

  return {
    configured: true,
    user: {
      id: socio.id,
      nome: socio.nome,
      num_socio_39: socio.num_socio_39,
      pagamento: socio.pagamento,
    },
  };
}

/**
 * Obtém os alertas ativos da tabela `alertas` no Supabase.
 * Retorna `null` se a tabela ainda não existir ou ocorrer erro de rede.
 */
export async function fetchActiveAlerts() {
  if (!isSupabaseConfigured()) return null;
  if (!checkRateLimit('alerts:fetch', RATE_LIMIT_RULES.alertsFetch).allowed) {
    return null;
  }

  try {
    const response = await fetch(
      `${SUPABASE_URL}/rest/v1/alertas?ativo=eq.true&order=pinned.desc,created_at.desc`,
      {
        method: 'GET',
        cache: 'no-store',
        headers: {
          apikey: SUPABASE_ANON_KEY,
          Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
        },
      }
    );

    if (!response.ok) {
      return null;
    }

    const rows = await response.json();
    if (!Array.isArray(rows) || rows.length === 0) {
      return Array.isArray(rows) ? [] : null;
    }

    return rows.map((row) => ({
      id: String(row.id),
      category: row.categoria || 'jogo',
      priority: row.prioridade || 'normal',
      badge: row.badge || 'AVISO',
      bannerTitle: row.banner_title || row.titulo,
      bannerSubtitle: row.banner_subtitle || row.resumo || '',
      title: row.titulo,
      summary: row.resumo || '',
      description: row.descricao || row.resumo || '',
      timeLabel: row.time_label || 'Agora',
      pinned: Boolean(row.pinned),
      active: row.ativo !== false,
      popupAuto: Boolean(row.popup_automatico) || row.prioridade === 'urgent',
      actionType: row.action_type || null,
      actionLabel: row.action_label || null,
    }));
  } catch (_) {
    return null;
  }
}
