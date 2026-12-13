const api = require('./_mangadex');
const projects = require('../mangas.json');
const cache = new Map();
const files = value => Array.isArray(value) && value.every(f => typeof f === 'string' && /^[\w.-]+\.(?:jpg|jpeg|png|webp|avif)$/i.test(f));

async function authorized(slug, id) {
  const project = typeof slug === 'string' && projects.find(p => p.slug === slug);
  if (!project || typeof id !== 'string' || !api.UUID.test(id)) throw api.error(404, 'Capítulo não encontrado.');
  const chapters = (await api.chapters()).filter(c => c.mangaId === project.mangadex_id).sort(api.chapterSort);
  const chapter = chapters.find(c => c.id === id);
  if (!chapter) throw api.error(404, 'Capítulo indisponível para leitura pela Kokoro Scans.');
  return { project, chapter, chapters };
}
async function manifest(id, refresh = false) {
  const hit = cache.get(id);
  if (!refresh && hit?.expires > Date.now()) return hit.value;
  if (!refresh && hit?.promise) return hit.promise;
  const promise = (async () => {
    const response = await fetch(`https://api.mangadex.org/at-home/server/${id}`, { signal: AbortSignal.timeout(8500), headers: { Accept: 'application/json' } });
    if (response.status === 429) throw api.error(429, 'Limite de requisições do MangaDex.');
    if (!response.ok) throw api.error(502, 'Imagens temporariamente indisponíveis.');
    const value = await response.json();
    const base = new URL(value.baseUrl);
    if (base.protocol !== 'https:' || base.username || base.password || base.hostname === 'localhost' || /^\d+\.\d+\.\d+\.\d+$/.test(base.hostname) || base.hostname.includes(':') || !/^[a-f0-9]{32}$/i.test(value.chapter?.hash || '') || !files(value.chapter?.data) || !value.chapter.data.length || !files(value.chapter?.dataSaver)) throw api.error(502, 'Resposta de imagens inválida.');
    return { baseUrl: value.baseUrl.replace(/\/$/, ''), hash: value.chapter.hash, pages: value.chapter.data, pagesSaver: value.chapter.dataSaver };
  })();
  cache.set(id, { promise });
  try { const value = await promise; cache.set(id, { value, expires: Date.now() + 300000 }); return value; }
  catch (error) { cache.delete(id); throw error; }
}
module.exports = { authorized, manifest };
