// Serviço nativo da Loja Oficial Grupo 39 (Catálogo, Stock Supabase e Encomendas)
import {
  sanitizeText,
  sanitizePositiveNumber,
  assertRateLimit,
  RATE_LIMIT_RULES,
} from '../utils/security';

export const STORE_SUPABASE_URL =
  process.env.EXPO_PUBLIC_STORE_SUPABASE_URL || 'https://oiskbsgtgcspqemsjckk.supabase.co';
export const STORE_SUPABASE_ANON_KEY =
  process.env.EXPO_PUBLIC_STORE_SUPABASE_ANON_KEY || 'sb_publishable_CE0-hcDQZCRFiBzYNqYAtQ_3RCV6ZVt';

export const STORE_WHATSAPP_PHONE = '351925155219';
export const STORE_IBAN = 'PT50 0018 0003 4730 0587 0202 9';
export const FREE_SHIPPING_THRESHOLD = 45.0;
export const SHIPPING_COST = 3.9;
export const SIZES_LIST = ['S', 'M', 'L', 'XL'];

export const COVER_LOOKBOOK = [
  {
    image: 'https://i.imgur.com/0ionAmih.jpg',
    productId: 'casaco-g39',
    tag: 'DESTAQUE · POR ENCOMENDA',
    title: 'Casaco G39',
    subtitle: 'Acabamento premium de bancada',
  },
  {
    image: 'https://i.imgur.com/YXg5grCh.jpg',
    productId: 'casaco-g39',
    tag: 'LOOKBOOK 26/27',
    title: 'Casaco G39 · Costas',
    subtitle: 'Identidade vilacondense',
  },
  {
    image: 'https://i.imgur.com/GJAgpFkh.jpg',
    productId: 'tshirt-g39',
    tag: 'EDIÇÃO ESPECIAL',
    title: 'T-Shirt G39',
    subtitle: 'Algodão respirável verde & branco',
  },
  {
    image: 'https://i.imgur.com/CmWzuxvh.jpg',
    productId: 'tshirt-g39',
    tag: 'COLEÇÃO OFICIAL',
    title: 'T-Shirt G39 · Detalhe',
    subtitle: 'Corte unissexo S ao XL',
  },
  {
    image: 'https://i.imgur.com/2xB0qHyh.jpg',
    productId: 'bone-g39',
    tag: 'NOVIDADE',
    title: 'Boné G39',
    subtitle: 'Bordado frontal estruturado',
  },
  {
    image: 'https://i.imgur.com/gymqygPh.jpg',
    productId: 'bone-g39',
    tag: 'ACESSÓRIOS',
    title: 'Boné G39 · Perfil',
    subtitle: 'Ajuste traseiro confortável',
  },
  {
    image: 'https://i.imgur.com/emfHpAsh.jpg',
    productId: 'panama-g39',
    tag: 'BANCADA',
    title: 'Panamá G39',
    subtitle: 'Essencial para deslocações',
  },
  {
    image: 'https://i.imgur.com/h624m99h.jpg',
    productId: 'panama-g39',
    tag: 'ESTILO ULTRAS',
    title: 'Panamá G39 · Pormenor',
    subtitle: 'Algodão leve e dobrável',
  },
  {
    image: 'https://i.imgur.com/GMYpwCi.jpeg',
    productId: 'cachecol-g39-caxinas',
    tag: 'OBRIGATÓRIO',
    title: 'Cachecol G39',
    subtitle: 'Malha jacquard dupla face',
  },
];

export const COVER_SLIDES = COVER_LOOKBOOK.map((item) => item.image);

export const INITIAL_PRODUCTS = [
  {
    id: 'casaco-g39',
    category: 'vestuario',
    name: 'Casaco G39',
    image: 'https://i.imgur.com/0ionAmih.jpg',
    images: [
      'https://i.imgur.com/0ionAmih.jpg',
      'https://i.imgur.com/YXg5grCh.jpg',
    ],
    price: 25.0,
    madeToOrder: true,
    requireSizeSelection: true,
    hideCardDesc: true,
    desc: '',
    orderAlert:
      'FABRICO POR ENCOMENDA (sem stock imediato): Este casaco é produzido por encomenda. É obrigatório escolher o tamanho antes de adicionar ao carrinho.',
    badge: 'Por Encomenda',
    badgeType: 'exclusive',
    hasSizes: true,
    specs: [
      'Fabrico por encomenda (nunca esgota, produção sob pedido)',
      'Seleção obrigatória de tamanho (S, M, L ou XL)',
      'Tecido resistente e confortável para uso diário e de bancada',
      'Detalhes oficiais do Grupo 39 com fecho e costuras reforçadas',
    ],
  },
  {
    id: 'tshirt-g39',
    category: 'vestuario',
    name: 'T-Shirt G39',
    image: 'https://i.imgur.com/GJAgpFkh.jpg',
    images: [
      'https://i.imgur.com/GJAgpFkh.jpg',
      'https://i.imgur.com/CmWzuxvh.jpg',
    ],
    price: 10.0,
    desc: '',
    badge: '',
    badgeType: 'exclusive',
    hasSizes: true,
    specs: [
      'Algodão/malha respirável de toque suave',
      'Identidade visual oficial Grupo 39 · Rio Ave FC',
      'Gola em rib reforçada para maior durabilidade',
      'Corte unissexo disponível do S ao XL',
    ],
  },
  {
    id: 'cachecol-g39-caxinas',
    category: 'cachecois',
    name: 'Cachecol G39 (Caxinas)',
    image: 'https://i.imgur.com/GMYpwCi.jpeg',
    images: ['https://i.imgur.com/GMYpwCi.jpeg'],
    price: 15.0,
    desc: 'Cachecol de bancada Grupo 39 edição Caxinas em malha jacquard dupla face de alta definição. Verde e branco com franjas tradicionais.',
    badge: 'Obrigatório',
    badgeType: 'top',
    hasSizes: false,
    specs: [
      'Malha acrílica 100% hipoalergénica de toque suave',
      'Dupla face com lettering de alta definição (Caxinas)',
      'Comprimento: 140cm x 18cm com franjas artesanais',
      'Tamanho Único · Cores resistentes a lavagens',
    ],
  },
  {
    id: 'cachecol-g39-rio-ave-e-nosso',
    category: 'cachecois',
    name: 'Cachecol G39 (Rio-Ave é nosso)',
    image: 'https://i.imgur.com/Ss3QAPL.jpeg',
    images: ['https://i.imgur.com/Ss3QAPL.jpeg'],
    price: 15.0,
    desc: 'Cachecol oficial de bancada com o lema "Rio-Ave é nosso" em malha jacquard dupla face. Indispensável para erguer as cores nos Arcos e nas deslocações.',
    badge: 'Oficial G39',
    badgeType: 'exclusive',
    hasSizes: false,
    specs: [
      'Malha acrílica 100% hipoalergénica de toque suave',
      'Dupla face com inscrição "Rio-Ave é nosso"',
      'Comprimento: 140cm x 18cm com franjas artesanais',
      'Tamanho Único · Cores resistentes a lavagens',
    ],
  },
  {
    id: 'patch-caveira',
    category: 'acessorios',
    name: 'Patch Caveira',
    image: 'https://i.imgur.com/iOFeGFJ.jpeg',
    images: ['https://i.imgur.com/iOFeGFJ.jpeg'],
    price: 0,
    comingSoon: true,
    desc: 'Patch bordado oficial Grupo 39 modelo Caveira. Ideal para personalizar casacos, mochilas, bonés ou cachecóis com o símbolo da claque.',
    badge: 'Em Breve',
    badgeType: 'exclusive',
    hasSizes: false,
    specs: [
      'Bordado de alta densidade com contorno reforçado',
      'Fácil aplicação por costura ou termocolagem',
      'Cores resistentes ao desgaste e lavagens',
      'Acabamento oficial Grupo 39',
    ],
  },
  {
    id: 'patch-trevo',
    category: 'acessorios',
    name: 'Patch Trevo',
    image: 'https://i.imgur.com/iOFeGFJ.jpeg',
    images: ['https://i.imgur.com/iOFeGFJ.jpeg'],
    price: 0,
    comingSoon: true,
    desc: 'Patch bordado oficial Grupo 39 modelo Trevo. Perfeito para aplicar em vestuário ou acessórios e levar a mística vilacondense para todo o lado.',
    badge: 'Em Breve',
    badgeType: 'exclusive',
    hasSizes: false,
    specs: [
      'Bordado de alta densidade com contorno reforçado',
      'Fácil aplicação por costura ou termocolagem',
      'Cores resistentes ao desgaste e lavagens',
      'Acabamento oficial Grupo 39',
    ],
  },
  {
    id: 'bone-g39',
    category: 'acessorios',
    name: 'Boné G39',
    image: 'https://i.imgur.com/2xB0qHyh.jpg',
    images: [
      'https://i.imgur.com/2xB0qHyh.jpg',
      'https://i.imgur.com/gymqygPh.jpg',
    ],
    price: 10.0,
    desc: 'Boné oficial do Grupo 39 com bordado em destaque e pala curva estruturada. Ajuste traseiro confortável para dias de sol na bancada e no dia a dia.',
    badge: 'Novidade',
    badgeType: 'exclusive',
    hasSizes: false,
    specs: [
      'Tecido estruturado resistente de alta qualidade',
      'Bordado frontal oficial Grupo 39',
      'Fecho traseiro ajustável (tamanho único)',
      'Pala curva para proteção solar confortável',
    ],
  },
  {
    id: 'panama-g39',
    category: 'acessorios',
    name: 'Panamá G39',
    image: 'https://i.imgur.com/emfHpAsh.jpg',
    images: [
      'https://i.imgur.com/emfHpAsh.jpg',
      'https://i.imgur.com/h624m99h.jpg',
    ],
    price: 12.0,
    desc: 'Panamá (bucket hat) oficial do Grupo 39, leve e confortável, com identidade da claque. Essencial para deslocações, jogos de tarde e festividades.',
    badge: 'Bancada',
    badgeType: 'top',
    hasSizes: false,
    specs: [
      'Algodão leve e respirável para máximo conforto',
      'Aba pespontada com formato clássico de bancada',
      'Detalhes oficiais Grupo 39 · Rio Ave FC',
      'Dobrável e fácil de transportar em deslocações',
    ],
  },
];

export function formatEuro(val) {
  return `${Number(val || 0).toFixed(2).replace('.', ',')} €`;
}

export function normalizeStockKey(str) {
  return String(str || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function isSingleSizeLabel(tamanho) {
  const n = normalizeStockKey(tamanho);
  return !n || n === 'unico' || n === 'u' || n === 'unique' || n === 'one size' || n === 'padrao' || n === 'n/a';
}

export function getVariantInfo(product, size, stockRegistry) {
  if (!product) return null;
  const targetSize = size || (product.requireSizeSelection ? null : 'L');
  if (product.hasSizes && !targetSize) return null;
  const key = product.hasSizes ? `${product.id}_${targetSize}` : `${product.id}_UNICO`;
  return stockRegistry?.[key] || null;
}

export function isVariantOutOfStock(product, size, stockRegistry) {
  if (product?.madeToOrder) return false;
  const info = getVariantInfo(product, size, stockRegistry);
  if (!info) return false;
  if (info.por_encomenda) return false;
  return !info.ativo || Number(info.stock_atual) <= 0;
}

export function getAvailableStock(product, size, stockRegistry) {
  if (product?.madeToOrder) return Infinity;
  const info = getVariantInfo(product, size, stockRegistry);
  if (!info) return Infinity;
  if (info.por_encomenda) return Infinity;
  if (!info.ativo) return 0;
  return Math.max(0, Number(info.stock_atual) || 0);
}

export function getStockBadgeState(product, size, stockRegistry, stockLoaded) {
  const info = getVariantInfo(product, size, stockRegistry);
  if (product?.madeToOrder || info?.por_encomenda) {
    return { text: 'Fabrico por encomenda', tone: 'made' };
  }
  if (!stockLoaded) {
    return { text: 'A verificar stock...', tone: 'loading' };
  }
  if (!info) {
    return { text: 'Stock indisponível', tone: 'loading' };
  }
  const qty = info.ativo ? Math.max(0, Number(info.stock_atual) || 0) : 0;
  if (qty <= 0) {
    return { text: 'Esgotado', tone: 'out' };
  }
  if (qty <= 3) {
    return { text: `Últimas ${qty} un.`, tone: 'low' };
  }
  return { text: `${qty} em stock`, tone: 'ok' };
}

export async function syncStoreStock(productsList = INITIAL_PRODUCTS) {
  assertRateLimit('store:sync', RATE_LIMIT_RULES.storeSync);

  const headers = {
    apikey: STORE_SUPABASE_ANON_KEY,
    Authorization: `Bearer ${STORE_SUPABASE_ANON_KEY}`,
    Accept: 'application/json',
  };

  let res = await fetch(
    `${STORE_SUPABASE_URL}/rest/v1/variantes_stock?select=id,tamanho,stock_atual,produtos(id,nome,preco,ativo,por_encomenda)`,
    { headers, cache: 'no-store' }
  );

  if (!res.ok) {
    res = await fetch(
      `${STORE_SUPABASE_URL}/rest/v1/variantes_stock?select=id,tamanho,stock_atual,produtos(id,nome,ativo)`,
      { headers, cache: 'no-store' }
    );
  }

  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }

  const data = await res.json();
  if (!Array.isArray(data)) {
    return { stockRegistry: {}, productOverrides: {} };
  }

  const nextRegistry = {};
  const productOverrides = {};

  data.forEach((row) => {
    const prodObj = Array.isArray(row.produtos) ? row.produtos[0] : row.produtos;
    if (!prodObj || !prodObj.nome) return;

    const dbNameNorm = normalizeStockKey(prodObj.nome);
    const matchedProduct =
      productsList.find((p) => normalizeStockKey(p.name) === dbNameNorm) ||
      productsList.find((p) => {
        const pNorm = normalizeStockKey(p.name);
        return pNorm.includes(dbNameNorm) || dbNameNorm.includes(pNorm);
      });

    if (!matchedProduct) return;

    const isActive = prodObj.ativo !== false;
    const isPorEncomenda = Boolean(prodObj.por_encomenda);
    const stockNum = Number(row.stock_atual) || 0;
    const prodPrice =
      prodObj.preco != null && Number.isFinite(Number(prodObj.preco))
        ? Number(prodObj.preco)
        : null;

    if (prodPrice !== null && prodPrice > 0) {
      productOverrides[matchedProduct.id] = {
        ...(productOverrides[matchedProduct.id] || {}),
        price: prodPrice,
      };
    }
    if (isPorEncomenda) {
      productOverrides[matchedProduct.id] = {
        ...(productOverrides[matchedProduct.id] || {}),
        madeToOrder: true,
        requireSizeSelection: true,
      };
    }

    if (matchedProduct.hasSizes) {
      const sizeNorm = String(row.tamanho || '').trim().toUpperCase();
      nextRegistry[`${matchedProduct.id}_${sizeNorm}`] = {
        id: row.id,
        produto_id: prodObj.id,
        tamanho: sizeNorm,
        stock_atual: stockNum,
        ativo: isActive,
        preco: prodPrice,
        por_encomenda: isPorEncomenda,
      };
    } else if (isSingleSizeLabel(row.tamanho) || !nextRegistry[`${matchedProduct.id}_UNICO`]) {
      nextRegistry[`${matchedProduct.id}_UNICO`] = {
        id: row.id,
        produto_id: prodObj.id,
        tamanho: row.tamanho || 'Único',
        stock_atual: stockNum,
        ativo: isActive,
        preco: prodPrice,
        por_encomenda: isPorEncomenda,
      };
    }
  });

  return { stockRegistry: nextRegistry, productOverrides };
}

export async function createPendingOrder({ itens, valor_total }) {
  assertRateLimit('store:order', RATE_LIMIT_RULES.storeOrder);

  const headers = {
    apikey: STORE_SUPABASE_ANON_KEY,
    Authorization: `Bearer ${STORE_SUPABASE_ANON_KEY}`,
    'Content-Type': 'application/json',
    Prefer: 'return=representation',
  };

  const sanitizedItems = Array.isArray(itens)
    ? itens.slice(0, 50).map((it) => ({
        ...it,
        name: sanitizeText(it?.name || it?.nome || '', { maxLength: 120 }),
        size: it?.size ? sanitizeText(it.size, { maxLength: 16 }) : it?.size,
        qty: Math.max(1, Math.min(99, Math.round(sanitizePositiveNumber(it?.qty, 1)))),
        price: sanitizePositiveNumber(it?.price, 0),
      }))
    : [];

  const payload = {
    itens: sanitizedItems,
    valor_total: Number(sanitizePositiveNumber(valor_total, 0).toFixed(2)),
    estado: 'pendente',
  };

  let res = await fetch(`${STORE_SUPABASE_URL}/rest/v1/encomendas_pendentes`, {
    method: 'POST',
    headers,
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    res = await fetch(`${STORE_SUPABASE_URL}/rest/v1/encomendas_pendentes`, {
      method: 'POST',
      headers: {
        ...headers,
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      throw new Error(errText || `HTTP ${res.status}`);
    }
    return { id: null };
  }

  const rows = await res.json().catch(() => []);
  const first = Array.isArray(rows) ? rows[0] : rows;
  return { id: first?.id || null };
}

export function buildWhatsAppOrderMessage({
  pedidoId,
  name,
  phoneCust,
  delivery,
  address,
  postal,
  city,
  payment,
  cart,
  shipping,
  total,
}) {
  let msg = `🟢⚪ *ENCOMENDA GRUPO 39*${pedidoId ? ` · #${pedidoId}` : ''}\n\n`;
  msg += `👤 *Cliente:* ${name} (${phoneCust})\n`;

  if (delivery === 'sede') {
    msg += `📍 *Entrega:* Sede G39 (Grátis)\n`;
  } else {
    msg += `📍 *Entrega CTT:* ${address}, ${postal} ${city}\n`;
  }

  msg += `💳 *Pagamento:* ${payment === 'dinheiro' ? 'Dinheiro (Sede)' : 'Transferência / IBAN'}\n\n`;

  msg += `🛒 *Artigos:*\n`;
  cart.forEach((item) => {
    const sizeTxt = item.size ? ` (${item.size})` : '';
    msg += `• ${item.qty}x ${item.name}${sizeTxt} — ${(item.price * item.qty).toFixed(2)}€\n`;
  });

  if (delivery === 'ctt') {
    msg += `🚚 Portes CTT: ${shipping === 0 ? 'Grátis' : `${shipping.toFixed(2)}€`}\n`;
  }
  msg += `\n💰 *TOTAL: ${total.toFixed(2)}€*\n`;

  if (payment !== 'dinheiro') {
    msg += `\n━━━━━━━━━━━━━━\n`;
    msg += `🏦 *IBAN:*\n`;
    msg += `*${STORE_IBAN}*\n`;
    msg += `━━━━━━━━━━━━━━\n`;
    msg += `📎 _Enviar comprovativo neste chat._`;
  }

  return msg;
}
