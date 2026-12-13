const api = require('./_mangadex');
const projects = require('../mangas.json');

module.exports = (req, res) => {
  const { slug, capitulo } = req.query;
  const project = typeof slug === 'string' && projects.find(p => p.slug === slug);
  if (!project || typeof capitulo !== 'string' || !api.UUID.test(capitulo)) return res.status(404).json({ error: 'Capítulo não encontrado.' });
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  return (async () => {
    const chapters = (await api.chapters()).filter(c => c.mangaId === project.mangadex_id).sort(api.chapterSort);
    const chapter = chapters.find(c => c.id === capitulo);
    if (!chapter) throw api.error(404, 'Capítulo indisponível para leitura pela Kokoro Scans.');
    const response = await fetch(`https://api.mangadex.org/at-home/server/${capitulo}`, { signal: AbortSignal.timeout(8500), headers: { Accept: 'application/json' } });
    if (response.status === 429) throw api.error(429, 'Limite de requisições do MangaDex. Tente novamente mais tarde.');
    if (!response.ok) throw api.error(502, 'Imagens temporariamente indisponíveis.');
    const data = await response.json();
    const base = data.baseUrl;
    const hash = data.chapter?.hash;
    const validFiles = files => Array.isArray(files) && files.every(f => typeof f === 'string' && /^[\w.-]+\.(?:jpg|jpeg|png|webp|avif)$/i.test(f));
    if (!/^https:\/\//.test(base || '') || !/^[a-f0-9]{32}$/i.test(hash || '') || !validFiles(data.chapter?.data) || !validFiles(data.chapter?.dataSaver) || !data.chapter.data.length) throw api.error(502, 'Imagens indisponíveis neste capítulo.');
    return { mangaId: project.mangadex_id, tituloObra: project.titulo, chapter, chapters, baseUrl: base, hash, pages: data.chapter.data, pagesSaver: data.chapter.dataSaver };
  })().then(value => res.status(200).json(value)).catch(e => res.status(e.status || 503).json({ error: e.message || 'Leitor indisponível.' }));
};
