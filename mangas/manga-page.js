(() => {
  const header = document.querySelector('[data-manga-header]');
  if (header) {
    let scheduled = false;
    const updateHeader = () => {
      const distance = Math.max(180, header.offsetHeight * 1.8);
      header.style.setProperty('--banner-opacity', String(1 - Math.min(1, window.scrollY / distance)));
      scheduled = false;
    };
    window.addEventListener('scroll', () => {
      if (!scheduled) { scheduled = true; requestAnimationFrame(updateHeader); }
    }, { passive: true });
    window.addEventListener('pageshow', updateHeader);
    updateHeader();
  }
  const slug = document.body.dataset.mangaSlug || location.pathname.split('/').pop().replace(/\.html$/, '');
  const list = document.querySelector('[data-chapter-list]');
  const readButton = document.querySelector('.read-button');
  if (readButton) {
    const start = document.createElement('a'); start.className = 'read-button'; start.dataset.startReading = ''; start.textContent = 'Começar leitura'; start.hidden = true;
    const resume = document.createElement('a'); resume.className = 'read-button'; resume.dataset.continueReading = ''; resume.textContent = 'Continuar leitura'; resume.hidden = true;
    readButton.before(start, resume);
  }
  const total = document.querySelector('.chapter-total');
  const synopsis = document.querySelector('[data-synopsis]');
  const toggle = document.querySelector('[data-synopsis-toggle]');
  const status = document.createElement('p');
  status.className = 'api-message';
  list?.before(status);
  const setText = (selector, value) => { const el = document.querySelector(selector); if (el && value) el.textContent = value; };
  const message = value => { status.textContent = value; };
  const cacheRead = key => { try { return JSON.parse(localStorage.getItem(key) || 'null'); } catch (_) { return null; } };
  const cacheWrite = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (_) {} };
  const request = async (url, key) => {
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('API indisponível');
      const value = await response.json();
      cacheWrite(key, value);
      return value;
    } catch (e) {
      const saved = cacheRead(key);
      if (saved) { message('Exibindo dados salvos. A atualização está temporariamente indisponível.'); return saved; }
      throw e;
    }
  };
  function updateToggle() {
    if (!synopsis || !toggle) return;
    synopsis.classList.remove('is-expanded', 'is-truncated');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.querySelector('[data-toggle-label]').textContent = 'Ler sinopse completa';
    const truncated = synopsis.scrollHeight > synopsis.clientHeight + 1;
    toggle.hidden = !truncated;
    if (truncated) synopsis.classList.add('is-truncated');
  }
  toggle?.addEventListener('click', () => {
    const expanded = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!expanded));
    synopsis.classList.toggle('is-expanded', !expanded);
    toggle.querySelector('[data-toggle-label]').textContent = expanded ? 'Ler sinopse completa' : 'Mostrar menos';
  });
  const badge = value => { const el = document.createElement('span'); el.className = 'metadata-badge'; el.textContent = value; return el; };
  function renderManga(m) {
    setText('.series-title', m.titulo);
    document.title = `${m.titulo} | Kokoro Scans`;
    const cover = document.querySelector('.series-cover');
    if (cover && m.capa) { cover.src = m.capa; cover.alt = `Capa de ${m.titulo}`; }
    if (cover && !m.capa) { cover.removeAttribute('src'); cover.alt = 'Capa indisponível'; }
    const read = document.querySelector('.read-button');
    if (read) read.href = m.mangadex_url;
    if (synopsis) { synopsis.replaceChildren(); const p = document.createElement('p'); p.textContent = m.sinopse; synopsis.append(p); requestAnimationFrame(updateToggle); }
    const row = document.querySelector('.metadata-row');
    if (row) {
      row.replaceChildren();
      const translation = badge(`Tradução: ${m.status}`);
      if (m.status === 'Ativo') translation.classList.add('is-active');
      row.append(translation, badge(`${m.capitulos} capítulos`));
      if (m.ultima_atualizacao) row.append(badge(`Atualizado em ${m.ultima_atualizacao}`));
      if (m.statusObra) row.append(badge(`Obra: ${m.statusObra}`));
    }
    const genres = document.querySelector('.genre-list');
    if (genres) genres.replaceChildren(...m.generos.map(name => { const tag = document.createElement('span'); tag.className = 'genre-tag'; tag.textContent = name; return tag; }));
    const details = document.querySelector('.details-grid');
    if (details) {
      details.querySelectorAll('[data-api-detail]').forEach(el => el.remove());
      const fields = [
        ['Títulos alternativos', m.titulosAlternativos?.flatMap(t => Object.values(t)).filter(Boolean).join(' · ')],
        ['Autor', m.autores?.join(' · ')], ['Artista', m.artistas?.join(' · ')], ['Ano', m.ano], ['Demografia', m.demografia]
      ];
      for (const [label, value] of fields) if (value) {
        const section = document.createElement('section'); section.dataset.apiDetail = '';
        const heading = document.createElement('h2'); heading.className = 'section-heading'; heading.textContent = label;
        const copy = document.createElement('div'); copy.className = 'team-credit'; copy.textContent = String(value);
        section.append(heading, copy); details.append(section);
      }
    }
  }
  function renderChapters(chapters) {
    if (!list) return;
    const fallbackUrl = document.body.dataset.fallbackChapter;
    if (/^https:\/\/mangadex\.org\/chapter\/[0-9a-f-]{36}$/i.test(fallbackUrl || '') && !chapters.some(chapter => chapter.url === fallbackUrl)) {
      chapters = [...chapters, {
        numero: document.body.dataset.fallbackChapterNumber || (document.body.dataset.fallbackChapterTitle ? '' : '0'),
        titulo: document.body.dataset.fallbackChapterTitle || '',
        url: fallbackUrl
      }];
    }
    list.replaceChildren();
    if (total) total.textContent = `Total: ${chapters.length}`;
    if (!chapters.length) { message('Nenhum capítulo publicado pela equipe até agora.'); return; }
    const slugPath = encodeURIComponent(slug);
    const valid = chapters.filter(chapter => chapter.id && chapter.mangaId);
    const start = document.querySelector('[data-start-reading]');
    if (start && valid.length) { start.hidden = false; start.href = `/ler/${slugPath}/${valid[valid.length - 1].id}`; }
    const current = cacheRead(`kokoro-reader-progress-${valid[0]?.mangaId}`);
    const resume = document.querySelector('[data-continue-reading]');
    if (resume && valid.some(c => c.id === current?.chapterId)) { resume.hidden = false; resume.href = `/ler/${slugPath}/${current.chapterId}?pagina=${current.page || 1}`; }
    for (const chapter of chapters) {
      const row = document.createElement('div'); row.className = 'chapter-row';
      const number = document.createElement('span'); number.className = 'chapter-number'; number.textContent = chapter.numero || '★';
      const copy = document.createElement('span'); copy.className = 'chapter-copy';
      const name = document.createElement('span'); name.className = 'chapter-name'; name.textContent = chapter.numero ? `Capítulo ${chapter.numero}${chapter.titulo ? ` · ${chapter.titulo}` : ''}` : (chapter.titulo || 'Capítulo especial');
      const sub = document.createElement('span'); sub.className = 'chapter-subtitle'; sub.textContent = ['Kokoro Scans · Português (BR)', chapter.volume && `Volume ${chapter.volume}`, chapter.data].filter(Boolean).join(' · ');
      const actions = document.createElement('span'); actions.className = 'chapter-links';
      if (chapter.id && chapter.mangaId) { const internal = document.createElement('a'); internal.href = `/ler/${slugPath}/${chapter.id}`; internal.textContent = 'Ler no site'; actions.append(internal); }
      const external = document.createElement('a'); external.href = chapter.url; external.target = '_blank'; external.rel = 'noopener noreferrer'; external.textContent = 'MangaDex ↗'; actions.append(external);
      copy.append(name, sub); row.append(number, copy, actions); list.append(row);
    }
  }
  async function init() {
    message('Carregando informações e capítulos...');
    try {
      const response = await fetch('/mangas.json');
      if (!response.ok) throw new Error('Configuração indisponível');
      const projects = await response.json();
      const project = projects.find(p => p.slug === slug);
      if (!project || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(project.mangadex_id || '')) { message('Mangá não encontrado na configuração.'); return; }
      const id = project.mangadex_id;
      const [mangaResult, chapterResult] = await Promise.allSettled([
        request(`/api/manga?id=${encodeURIComponent(id)}`, `kokoro-manga-${id}`),
        request(`/api/capitulos?manga=${encodeURIComponent(id)}`, `kokoro-capitulos-${id}`)
      ]);
      if (mangaResult.status === 'fulfilled') renderManga(mangaResult.value);
      if (chapterResult.status === 'fulfilled') renderChapters(chapterResult.value);
      else if (document.body.dataset.fallbackChapter) renderChapters([]);
      if (mangaResult.status === 'rejected' || chapterResult.status === 'rejected') message('Informações temporariamente indisponíveis. Tente novamente em instantes.');
      else if (chapterResult.value.length) message('');
    } catch (e) { message('Não foi possível carregar as informações. Tente novamente em instantes.'); }
  }
  const shareButton = document.querySelector('[data-share]');
  const toast = document.querySelector('[data-toast]');
  shareButton?.addEventListener('click', async () => {
    const slug = document.body.dataset.mangaSlug;
    const url = slug ? `${location.origin}/api/compartilhar?slug=${encodeURIComponent(slug)}&v=3` : location.href;
    try {
      if (navigator.share) await navigator.share({
        title: document.querySelector('h1')?.textContent || 'Kokoro Scans',
        text: (synopsis?.textContent || '').trim().slice(0, 157),
        url
      });
      else { await navigator.clipboard.writeText(url); toast.textContent = 'Link copiado para compartilhar.'; toast.classList.add('is-visible'); setTimeout(() => toast.classList.remove('is-visible'), 2800); }
    } catch (e) { if (e.name !== 'AbortError' && toast) { toast.textContent = 'Não foi possível compartilhar.'; toast.classList.add('is-visible'); setTimeout(() => toast.classList.remove('is-visible'), 2800); } }
  });
  init();
})();
