const projects = require('../mangas.json');
const { CONFIG, UUID } = require('./_mangadex');

module.exports = async (req, res) => {
  const slug = req.query.slug;
  const project = typeof slug === 'string' && projects.find(item => item.slug === slug);
  if (!project || !UUID.test(project.mangadex_id)) return res.status(404).end('Capa não encontrada.');

  try {
    const metadataResponse = await fetch(`${CONFIG.API_URL}/manga/${project.mangadex_id}?includes%5B%5D=cover_art`, {
      signal: AbortSignal.timeout(8500), headers: { Accept: 'application/json' }
    });
    if (!metadataResponse.ok) throw new Error('Metadados indisponíveis');
    const metadata = await metadataResponse.json();
    const file = metadata.data?.relationships?.find(item => item.type === 'cover_art')?.attributes?.fileName;
    if (!/^[\w.-]+\.(?:jpg|jpeg|png|webp)$/i.test(file || '')) throw new Error('Capa indisponível');
    const imageResponse = await fetch(`${CONFIG.COVER_URL}/${project.mangadex_id}/${file}.512.jpg`, {
      signal: AbortSignal.timeout(8500)
    });
    const type = imageResponse.headers.get('content-type') || '';
    if (!imageResponse.ok || !type.startsWith('image/')) throw new Error('Imagem indisponível');
    const bytes = Buffer.from(await imageResponse.arrayBuffer());
    if (bytes.length > 3000000) throw new Error('Imagem muito grande');
    res.setHeader('Content-Type', type);
    res.setHeader('Content-Length', String(bytes.length));
    res.setHeader('Content-Disposition', 'inline; filename="capa.jpg"');
    res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
    return res.status(200).send(bytes);
  } catch (_) {
    res.setHeader('Cache-Control', 'no-store');
    return res.status(502).end('Capa indisponível.');
  }
};
