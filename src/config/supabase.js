/**
 * Configuração da Base de Dados Supabase (Grupo 39)
 *
 * Preenche SUPABASE_URL e SUPABASE_ANON_KEY com os valores do teu projeto em:
 * Supabase Dashboard -> Project Settings (⚙️) -> API
 */
export const SUPABASE_URL = 'https://hhmjagzoahlwuodoykyr.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_-bBSLtZkiL_lwZgyYA8D5g_UXRH14KH';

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

  const cleanPhone = String(phone || '').replace(/\s+/g, '').trim();
  const cleanPass = String(password || '').trim();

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
