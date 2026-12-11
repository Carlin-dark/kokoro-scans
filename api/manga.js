const api = require('./_mangadex');
module.exports = (req, res) => {
  const id = req.query.id;
  if (typeof id !== 'string' || !api.UUID.test(id)) return res.status(400).json({ error: 'UUID inválido.' });
  return api.send(res, api.catalog().then(ms => {
    const item = ms.find(m => m.id === id);
    if (!item) throw api.error(404, 'Mangá não encontrado entre as traduções da equipe.');
    return item;
  }), 300);
};
