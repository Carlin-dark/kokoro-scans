const api = require('./_mangadex');
module.exports = (req, res) => api.send(res, api.catalog());
