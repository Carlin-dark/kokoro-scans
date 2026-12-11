const api = require('./_mangadex');
module.exports = (req, res) => api.send(res, Promise.all([api.chapters(), api.catalog()]).then(([cs, ms]) => {
  const byId = new Map(ms.map(m => [m.id, m]));
  return cs.sort((a, b) => Date.parse(b.publicadoEm) - Date.parse(a.publicadoEm)).slice(0, 20).map(c => ({ ...c, manga: byId.get(c.mangaId) })).filter(c => c.manga);
}));
