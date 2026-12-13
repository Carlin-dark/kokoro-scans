const reader = require('./_reader');

async function report(url, success, cached, bytes, duration) {
  if (new URL(url).hostname.endsWith('mangadex.org')) return;
  try {
    await fetch('https://api.mangadex.network/report', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url, success, cached, bytes, duration }), signal: AbortSignal.timeout(2500)
    });
  } catch (_) {}
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const { slug, capitulo, pagina, qualidade } = req.query;
  const index = Number(pagina) - 1;
  if (!Number.isSafeInteger(index) || index < 0 || index > 999 || !['data', 'data-saver'].includes(qualidade)) return res.status(400).end('Página inválida.');
  try {
    const { chapter } = await reader.authorized(slug, capitulo);
    const info = await reader.manifest(chapter.id, req.query.refresh === '1');
    const name = qualidade === 'data-saver' ? info.pagesSaver[index] : info.pages[index];
    if (!name) return res.status(404).end('Página não encontrada.');
    const url = `${info.baseUrl}/${qualidade}/${info.hash}/${name}`;
    const started = Date.now(); let upstream, bytes = 0, cached = false, success = false;
    try {
      upstream = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(15000), headers: { Accept: 'image/avif,image/webp,image/png,image/jpeg' } });
      cached = /^HIT/i.test(upstream.headers.get('x-cache') || '');
      const length = Number(upstream.headers.get('content-length'));
      if (Number.isFinite(length) && length > 4200000) return res.status(413).end('Imagem acima do limite da Vercel.');
      const type = upstream.headers.get('content-type') || '';
      if (!upstream.ok || !/^image\/(?:jpeg|png|webp|avif)$/i.test(type)) return res.status(502).end('Imagem indisponível no MangaDex.');
      const chunks = [];
      for await (const chunk of upstream.body) { bytes += chunk.length; if (bytes > 4200000) { await upstream.body.cancel().catch(() => {}); return res.status(413).end('Imagem acima do limite da Vercel.'); } chunks.push(chunk); }
      success = true;
      res.setHeader('Content-Type', type);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      return res.status(200).send(Buffer.concat(chunks));
    } catch (_) { return res.status(502).end('Falha ao buscar imagem no MangaDex.'); }
    finally { await report(url, success, cached, bytes, Date.now() - started); }
  } catch (error) { return res.status(error.status || 503).end(error.message || 'Leitor indisponível.'); }
};
