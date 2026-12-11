const projects = require('../mangas.json');
const mangaDex = require('./_mangadex');

const SITE = 'https://kokoro-scans-jade.vercel.app';
const escapeHtml = value => String(value || '').replace(/[&<>"']/g, char => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
})[char]);
const brief = value => {
  const words = String(value || '').replace(/\s+/g, ' ').trim();
  return words.length > 160 ? `${words.slice(0, 157).replace(/\s+\S*$/, '')}…` : words;
};

module.exports = async (req, res) => {
  const slug = req.query.slug;
  const project = typeof slug === 'string' && projects.find(item => item.slug === slug);
  if (!project) return res.status(404).end('Mangá não encontrado.');

  let manga = null;
  try { manga = (await mangaDex.mangas([project.mangadex_id]))[0]; } catch (_) {}

  const title = manga?.titulo || project.titulo;
  const description = brief(manga?.sinopse || project.sinopse);
  const image = `${SITE}/api/capa-compartilhar?slug=${encodeURIComponent(slug)}&v=3`;
  const page = SITE + project.pagina.replace(/\.html$/, '');
  const share = `${SITE}/api/compartilhar?slug=${encodeURIComponent(slug)}&v=3`;
  const tags = [
    `<title>${escapeHtml(title)} | Kokoro Scans</title>`,
    `<meta name="description" content="${escapeHtml(description)}">`,
    `<meta property="og:type" content="website">`,
    `<meta property="og:site_name" content="Kokoro Scans">`,
    `<meta property="og:title" content="${escapeHtml(title)} | Kokoro Scans">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:url" content="${escapeHtml(share)}">`,
    `<meta name="twitter:card" content="summary_large_image">`,
    `<meta name="twitter:title" content="${escapeHtml(title)} | Kokoro Scans">`,
    `<meta name="twitter:description" content="${escapeHtml(description)}">`,
  ];
  if (image) tags.push(
    `<meta property="og:image" content="${escapeHtml(image)}">`,
    `<meta property="og:image:secure_url" content="${escapeHtml(image)}">`,
    `<meta property="og:image:type" content="image/jpeg">`,
    `<meta property="og:image:alt" content="${escapeHtml(`Capa de ${title}`)}">`,
    `<meta name="twitter:image" content="${escapeHtml(image)}">`
  );
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=86400');
  return res.status(200).end(`<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">${tags.join('')}</head><body><a href="${escapeHtml(page)}">Abrir ${escapeHtml(title)} na Kokoro Scans</a><script>location.replace(${JSON.stringify(page)})</script></body></html>`);
};
