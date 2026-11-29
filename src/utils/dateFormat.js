export function formatValidadeDate(raw, fallback = '30/06/2027') {
  if (!raw) return fallback;
  const str = String(raw).trim();
  if (!str) return fallback;

  // YYYY-MM-DD or YYYY/MM/DD (with optional ISO time)
  const isoMatch = str.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
  if (isoMatch) {
    const [, yyyy, mm, dd] = isoMatch;
    return `${dd.padStart(2, '0')}/${mm.padStart(2, '0')}/${yyyy}`;
  }

  // DD/MM/YYYY or MM/DD/YYYY (detectar formato americano quando o 2.º grupo > 12)
  const slashMatch = str.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (slashMatch) {
    const [, first, second, yyyy] = slashMatch;
    const n1 = Number(first);
    const n2 = Number(second);
    if (n1 <= 12 && n2 > 12) {
      return `${second.padStart(2, '0')}/${first.padStart(2, '0')}/${yyyy}`;
    }
    return `${first.padStart(2, '0')}/${second.padStart(2, '0')}/${yyyy}`;
  }

  // MM/YYYY or MM-YYYY
  const myMatch = str.match(/^(\d{1,2})[-/](\d{4})$/);
  if (myMatch) {
    const month = Number(myMatch[1]);
    const year = Number(myMatch[2]);
    if (month >= 1 && month <= 12) {
      const lastDay = new Date(year, month, 0).getDate();
      return `${String(lastDay).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
    }
  }

  // YYYY-MM or YYYY/MM
  const ymMatch = str.match(/^(\d{4})[-/](\d{1,2})$/);
  if (ymMatch) {
    const year = Number(ymMatch[1]);
    const month = Number(ymMatch[2]);
    if (month >= 1 && month <= 12) {
      const lastDay = new Date(year, month, 0).getDate();
      return `${String(lastDay).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
    }
  }

  // Fallback JS Date parse
  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) {
    const dd = String(parsed.getDate()).padStart(2, '0');
    const mm = String(parsed.getMonth() + 1).padStart(2, '0');
    const yyyy = parsed.getFullYear();
    return `${dd}/${mm}/${yyyy}`;
  }

  return fallback;
}
