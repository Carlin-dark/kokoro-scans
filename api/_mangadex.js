const CONFIG = Object.freeze({
  API_URL: 'https://api.mangadex.org',
  COVER_URL: 'https://uploads.mangadex.org/covers',
  WEBSITE_URL: 'https://mangadex.org',
  GROUP_ID: '29c3077c-7a2c-4feb-bcf4-e02d65dfefd4',
  GROUP_NAME: 'KokoroScans',
  LANGUAGE: 'pt-br',
  CONTENT_RATINGS: ['safe', 'suggestive', 'erotica', 'pornographic'],
  CACHE_DURATION: 300000,
  META_DURATION: 86400000,
});
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const cache = new Map();
const projects = require('../mangas.json');

function add(params, key, value) {
  if (Array.isArray(value)) value.forEach(item => params.append(`${key}[]`, item));
  else params.append(key, String(value));
}
function query(resource, values) {
  const url = new URL(resource, CONFIG.API_URL);
  for (const [key, value] of Object.entries(values)) add(url.searchParams, key, value);
  return url;
}
function error(status, message) { const e = new Error(message); e.status = status; return e; }
function pause(ms) { return new Promise(resolve => setTimeout(resolve, ms)); }

async function cached(key, duration, loader) {
  const hit = cache.get(key);
  if (hit?.value && hit.expires > Date.now()) return hit.value;
  if (hit?.promise) return hit.promise;
  const promise = loader().then(value => {
    cache.set(key, { value, expires: Date.now() + duration });
    return value;
  }).catch(e => {
    if (hit?.value) {
      cache.set(key, { value: hit.value, expires: Date.now() + 30000 });
      return hit.value;
    }
    cache.delete(key);
    throw e;
  });
  cache.set(key, { ...hit, promise });
  return promise;
}

async function request(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    let response;
    try { response = await fetch(url, { signal: AbortSignal.timeout(8500), headers: { Accept: 'application/json' } }); }
    catch (e) { if (attempt < 2) { await pause(350 * (attempt + 1)); continue; } throw error(503, 'MangaDex indisponível no momento.'); }
    if ((response.status === 429 || response.status >= 500) && attempt < 2) {
      const retry = Number(response.headers.get('retry-after'));
      const rateReset = Number(response.headers.get('x-ratelimit-retry-after'));
      const wait = Number.isFinite(retry) && retry > 0 ? retry * 1000 :
        Number.isFinite(rateReset) && rateReset > 0 ? Math.max(0, rateReset * 1000 - Date.now()) : 500 * (attempt + 1);
      if (wait > 3000) throw error(429, 'Limite de requisições do MangaDex atingido.');
      await pause(wait);
      continue;
    }
    if (!response.ok) throw error(response.status === 429 ? 429 : 502, response.status === 429 ? 'Limite de requisições do MangaDex atingido.' : 'Falha ao consultar o MangaDex.');
    const json = await response.json();
    if (json.result !== 'ok') throw error(502, 'Resposta inválida do MangaDex.');
    return json;
  }
  throw error(503, 'MangaDex indisponível no momento.');
}

async function allPages(resource, params) {
  const data = [];
  for (let offset = 0; ; offset += 100) {
    const result = await request(query(resource, { ...params, limit: 100, offset }));
    data.push(...result.data);
    if (!result.data.length || offset + result.data.length >= result.total) break;
    if (offset >= 9900) throw error(503, 'Limite de paginação da API atingido.');
  }
  return data;
}
const relation = (item, type) => item.relationships?.find(rel => rel.type === type);
const text = value => typeof value === 'string' ? value.trim() : '';
const date = value => { const n = Date.parse(value); return Number.isFinite(n) ? new Date(n).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo' }) : ''; };
const readable = chapter => {
  const a = chapter.attributes || {};
  return a.translatedLanguage === CONFIG.LANGUAGE && !a.isUnavailable && Number(a.pages) > 0 && !a.externalUrl &&
    Date.parse(a.publishAt) <= Date.now() && Date.parse(a.readableAt || a.publishAt) <= Date.now() &&
    chapter.relationships?.some(r => r.type === 'scanlation_group' && r.id === CONFIG.GROUP_ID) &&
    UUID.test(relation(chapter, 'manga')?.id || '');
};
const numeric = value => /^\d+(?:\.\d+)?$/.test(value || '') ? Number(value) : null;
function chapterSort(a, b) {
  const an = numeric(a.numero), bn = numeric(b.numero);
  if (an !== null && bn !== null && an !== bn) return bn - an;
  if (an !== null && bn === null) return -1;
  if (an === null && bn !== null) return 1;
  return Date.parse(b.publicadoEm) - Date.parse(a.publicadoEm);
}
function chapterKey(c) {
  const volume = numeric(c.volume) ?? c.volume;
  const number = numeric(c.numero) ?? (c.numero || `especial:${c.titulo.toLocaleLowerCase('pt-BR')}`);
  return `${c.mangaId}:${volume}:${number}`;
}
function unique(chapters) {
  const byKey = new Map();
  for (const c of chapters) {
    const key = chapterKey(c), prev = byKey.get(key);
    if (!prev || Date.parse(c.publicadoEm) > Date.parse(prev.publicadoEm)) byKey.set(key, c);
  }
  return [...byKey.values()];
}
function transformChapter(item) {
  const a = item.attributes;
  return { id: item.id, mangaId: relation(item, 'manga').id, numero: text(a.chapter), titulo: text(a.title), volume: text(a.volume), publicadoEm: a.publishAt, data: date(a.publishAt), url: `${CONFIG.WEBSITE_URL}/chapter/${item.id}` };
}
async function chapters() {
  return cached('chapters', CONFIG.CACHE_DURATION, async () => {
    const items = await allPages('/chapter', { groups: [CONFIG.GROUP_ID], translatedLanguage: [CONFIG.LANGUAGE], contentRating: CONFIG.CONTENT_RATINGS, 'order[publishAt]': 'desc' });
    return unique(items.filter(readable).map(transformChapter));
  });
}
function cover(item) {
  const file = relation(item, 'cover_art')?.attributes?.fileName;
  if (typeof file !== 'string' || !/^[\w.-]+\.(?:jpg|jpeg|png|webp)$/i.test(file)) return '';
  const params = new URLSearchParams({ manga: item.id, arquivo: file });
  return `/api/capa?${params}`;
}
function title(a) { return text(a.title?.['pt-br']) || text(a.title?.en) || Object.values(a.title || {}).map(text).find(Boolean) || ''; }
function metadata(item) {
  const a = item.attributes || {};
  const p = projects.find(x => x.mangadex_id === item.id);
  const pagina = p?.pagina && /^\/mangas\/[a-z0-9-]+\.html$/.test(p.pagina) ? p.pagina : '';
  const coverUrl = text(p?.capa) || cover(item);
  const names = type => [...new Set((item.relationships || []).filter(r => r.type === type).map(r => text(r.attributes?.name)).filter(Boolean))];
  return {
    id: item.id, slug: p?.slug || '', pagina, titulo: text(p?.titulo) || title(a), titulosAlternativos: a.altTitles || [],
    sinopse: text(p?.sinopse) || text(a.description?.['pt-br']) || 'Sinopse em português ainda não adicionada.',
    capa: /^https:\/\//.test(coverUrl) || coverUrl.startsWith('/api/capa?') ? coverUrl : '', autores: names('author'), artistas: names('artist'),
    ano: Number.isInteger(a.year) ? a.year : null, generos: (a.tags || []).filter(t => ['genre', 'theme', 'format'].includes(t.attributes?.group)).map(t => text(t.attributes?.name?.['pt-br']) || text(t.attributes?.name?.en)).filter(Boolean),
    demografia: text(a.publicationDemographic), statusObra: ({ ongoing: 'Em publicação', completed: 'Concluído', hiatus: 'Em hiato', cancelled: 'Cancelado' })[a.status] || '',
    status: text(p?.status) || 'Não definido', mangadex_url: `${CONFIG.WEBSITE_URL}/title/${item.id}`, sakura_url: /^https:\/\/sakuramangas\.org\//.test(p?.sakura_url || '') ? p.sakura_url : '',
  };
}
async function mangas(ids) {
  if (!ids.length) return [];
  const key = `mangas:${[...ids].sort().join(',')}`;
  return cached(key, CONFIG.META_DURATION, async () => {
    const result = [];
    for (let i = 0; i < ids.length; i += 100) {
      const page = await request(query('/manga', { ids: ids.slice(i, i + 100), includes: ['cover_art', 'author', 'artist'], contentRating: CONFIG.CONTENT_RATINGS, limit: 100 }));
      result.push(...page.data.map(metadata));
    }
    return result;
  });
}
async function catalog() {
  const cs = await chapters();
  const ids = [...new Set([
    ...cs.map(c => c.mangaId),
    ...projects.filter(p => p.pagina).map(p => p.mangadex_id),
  ])];
  const ms = await mangas(ids);
  return ms.filter(m => m.pagina).map(m => {
    const own = cs.filter(c => c.mangaId === m.id).sort(chapterSort);
    const recent = [...own].sort((a, b) => Date.parse(b.publicadoEm) - Date.parse(a.publicadoEm))[0];
    return { ...m, capitulos: own.length, ultimoCapitulo: own[0]?.numero || '', ultima_atualizacao: recent?.data || '', ultimoLancamento: recent?.publicadoEm || '' };
  }).sort((a, b) => Date.parse(b.ultimoLancamento) - Date.parse(a.ultimoLancamento));
}
function send(res, work, duration = 300) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  return work.then(data => {
    res.setHeader('Cache-Control', `public, s-maxage=${duration}, stale-while-revalidate=86400`);
    return res.status(200).json(data);
  }).catch(e => {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(e.status || 503).json({ error: e.message || 'Dados temporariamente indisponíveis.' });
  });
}
module.exports = { CONFIG, UUID, chapters, mangas, catalog, chapterSort, send, error };
