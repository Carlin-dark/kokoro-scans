const reader = require('./_reader');

module.exports = (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  return (async () => {
    const { project, chapter, chapters } = await reader.authorized(req.query.slug, req.query.capitulo);
    const images = await reader.manifest(chapter.id);
    return { mangaId: project.mangadex_id, tituloObra: project.titulo, chapter, chapters, pageCount: images.pages.length };
  })().then(value => res.status(200).json(value)).catch(e => res.status(e.status || 503).json({ error: e.message || 'Leitor indisponível.' }));
};
