const { CONFIG, UUID } = require('./_mangadex');

module.exports = async (req, res) => {
  const manga = req.query.manga;
  const arquivo = req.query.arquivo;
  if (typeof manga !== 'string' || !UUID.test(manga) || typeof arquivo !== 'string' || !/^[\w.-]+\.(?:jpg|jpeg|png|webp)$/i.test(arquivo)) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(400).end('Capa inválida.');
  }
  try {
    const upstream = await fetch(`${CONFIG.COVER_URL}/${manga}/${arquivo}.512.jpg`, { signal: AbortSignal.timeout(8500) });
    const type = upstream.headers.get('content-type') || '';
    if (!upstream.ok || !type.startsWith('image/')) throw new Error('Capa indisponível');
    const bytes = Buffer.from(await upstream.arrayBuffer());
    if (bytes.length > 3000000) throw new Error('Capa muito grande');
    res.setHeader('Content-Type', type);
    res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
    return res.status(200).send(bytes);
  } catch (_) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).end('Capa indisponível.');
  }
};
