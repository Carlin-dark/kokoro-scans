const api = require('./_mangadex');
module.exports = (req, res) => {
  const id = req.query.manga;
  if (typeof id !== 'string' || !api.UUID.test(id)) return res.status(400).json({ error: 'UUID inválido.' });
  return api.send(res, api.chapters().then(cs => cs.filter(c => c.mangaId === id).sort(api.chapterSort)));
};
