(() => {
  const $ = id => document.getElementById(id);
  const match = location.pathname.match(/^\/ler\/([a-z0-9-]+)\/([0-9a-f-]{36})$/i);
  const defaults = { mode: 'single', direction: 'rtl', quality: 'data-saver', fit: 'screen', background: 'gray', tapSides: true, rightTap: 'auto', firstPageAlone: true, maxWidth: 1000, gap: 4, hideControls: false };
  let prefs;
  try { prefs = { ...defaults, ...JSON.parse(localStorage.getItem('kokoro-reader-settings') || '{}') }; } catch (_) { prefs = { ...defaults }; }
  let data, page = 1, total = 0, slug = match?.[1], chapterId = match?.[2], observer;
  const notice = message => { $('notice').textContent = message; $('notice').hidden = !message; };
  const progressKey = id => `kokoro-reader-progress-${id}`;
  const readProgress = id => { try { return JSON.parse(localStorage.getItem(progressKey(id)) || 'null'); } catch (_) { return null; } };
  const save = () => { if (!data) return; try { localStorage.setItem(progressKey(data.mangaId), JSON.stringify({ mangaId: data.mangaId, chapterId, page, total, percent: Math.round(page / total * 100), updatedAt: new Date().toISOString(), state: page >= total ? 'completed' : 'reading' })); } catch (_) {} };
  const customSelects = [];
  function closeSelects(except) { for (const item of customSelects) if (item !== except) { item.list.hidden = true; item.button.setAttribute('aria-expanded', 'false'); } }
  function enhanceSelects() {
    for (const select of document.querySelectorAll('#settings select')) {
      const shell = document.createElement('span'); shell.className = 'custom-select';
      const button = document.createElement('button'); button.type = 'button'; button.className = 'select-trigger'; button.setAttribute('aria-haspopup', 'listbox'); button.setAttribute('aria-expanded', 'false');
      const value = document.createElement('span'); const arrow = document.createElement('span'); arrow.className = 'select-chevron'; arrow.setAttribute('aria-hidden', 'true'); button.append(value, arrow);
      const list = document.createElement('span'); list.className = 'select-options'; list.setAttribute('role', 'listbox'); list.hidden = true;
      for (const option of select.options) { const choice = document.createElement('button'); choice.type = 'button'; choice.className = 'select-option'; choice.setAttribute('role', 'option'); choice.dataset.value = option.value; choice.textContent = option.textContent; choice.addEventListener('click', e => { e.preventDefault(); select.value = option.value; select.dispatchEvent(new Event('change', { bubbles: true })); closeSelects(); button.focus(); }); list.append(choice); }
      button.addEventListener('click', e => { e.preventDefault(); const open = list.hidden; closeSelects(); list.hidden = !open; button.setAttribute('aria-expanded', String(open)); if (open) list.querySelector('[aria-selected="true"]')?.focus(); });
      button.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); closeSelects(shell.item); list.hidden = false; button.setAttribute('aria-expanded', 'true'); (e.key === 'ArrowDown' ? list.firstElementChild : list.lastElementChild)?.focus(); } });
      list.addEventListener('keydown', e => { const options = [...list.children], index = options.indexOf(document.activeElement); if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeSelects(); button.focus(); } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); options[(index + (e.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length]?.focus(); } });
      select.after(shell); shell.append(button, list); select.classList.add('native-select');
      const item = { select, shell, button, list, value }; shell.item = item; customSelects.push(item);
    }
    document.addEventListener('click', e => { if (!e.target.closest('.custom-select')) closeSelects(); });
  }
  function syncSelects() { for (const item of customSelects) { item.value.textContent = item.select.selectedOptions[0]?.textContent || ''; for (const choice of item.list.children) choice.setAttribute('aria-selected', String(choice.dataset.value === item.select.value)); } }
  function applyPrefs() {
    document.body.dataset.background = prefs.background; document.body.dataset.fit = prefs.fit;
    document.body.classList.toggle('auto-hide', !!prefs.hideControls);
    document.documentElement.style.setProperty('--reader-width', `${prefs.maxWidth}px`);
    document.documentElement.style.setProperty('--page-gap', `${prefs.gap}px`);
    for (const key of ['mode','direction','quality','fit','background','rightTap','maxWidth','gap']) $(key).value = prefs[key];
    for (const key of ['tapSides','firstPageAlone','hideControls']) $(key).checked = !!prefs[key];
    $('widthValue').textContent = `${prefs.maxWidth} px`; $('gapValue').textContent = `${prefs.gap} px`;
    syncSelects();
  }
  function urlFor(c) { return `/ler/${slug}/${c.id}`; }
  function update() {
    if (!data) return;
    page = Math.max(1, Math.min(total, page));
    $('count').textContent = `Página ${page} de ${total}`;
    $('progress').max = total; $('progress').value = page;
    const url = new URL(location.href); url.searchParams.set('pagina', page); history.replaceState(null, '', url);
    $('prev').disabled = page === 1; $('next').disabled = page === total;
    $('finished').hidden = page < total;
    save();
  }
  function image(index, refresh = false) {
    const frame = document.createElement('div'); frame.className = 'page-loading';
    frame.setAttribute('role', 'status'); frame.setAttribute('aria-label', `Carregando página ${index + 1}`);
    const label = document.createElement('span'); label.className = 'sr-only'; label.textContent = `Carregando página ${index + 1}...`;
    const img = document.createElement('img');
    img.src = `/api/pagina?slug=${encodeURIComponent(slug)}&capitulo=${encodeURIComponent(chapterId)}&pagina=${index + 1}&qualidade=${encodeURIComponent(prefs.quality)}${refresh ? '&refresh=1' : ''}`;
    img.alt = `Página ${index + 1} de ${total}`; img.decoding = 'async'; img.loading = index <= page ? 'eager' : 'lazy';
    img.addEventListener('load', () => { frame.classList.add('is-ready'); frame.removeAttribute('role'); frame.removeAttribute('aria-label'); label.remove(); });
    img.addEventListener('error', () => {
      const box = document.createElement('div'); box.className = 'image-error';
      const message = document.createElement('p'); message.textContent = `Não foi possível carregar a página ${index + 1}. O servidor de imagens pode estar indisponível ou impedir a exibição neste site.`;
      const retry = document.createElement('button'); retry.type = 'button'; retry.textContent = 'Tentar novamente';
      retry.onclick = async () => {
        retry.disabled = true; retry.textContent = 'Atualizando acesso...';
        try {
          const replacement = image(index, true);
          box.replaceWith(replacement);
        } catch (error) { message.textContent = error.message || 'Falha ao atualizar o acesso.'; retry.disabled = false; retry.textContent = 'Tentar novamente'; }
      };
      const original = document.createElement('a'); original.href = data.chapter.url; original.target = '_blank'; original.rel = 'noopener noreferrer'; original.textContent = 'Ler no MangaDex ↗';
      box.append(message, retry, original); frame.replaceWith(box);
    });
    frame.append(label, img);
    return frame;
  }
  function render() {
    if (!data) return;
    observer?.disconnect();
    const box = $('pages'); box.replaceChildren(); box.className = prefs.mode;
    if (prefs.mode === 'vertical') {
      Array.from({ length: total }, (_, i) => i).forEach(i => { const section = document.createElement('section'); section.dataset.page = i + 1; section.append(image(i)); box.append(section); });
      observer = new IntersectionObserver(entries => { const visible = entries.filter(e => e.isIntersecting).sort((a,b) => b.intersectionRatio - a.intersectionRatio)[0]; if (visible) { page = Number(visible.target.dataset.page); update(); } }, { threshold: [0.25, 0.5, 0.75] });
      box.querySelectorAll('section').forEach(el => observer.observe(el));
      requestAnimationFrame(() => box.querySelector(`[data-page="${page}"]`)?.scrollIntoView());
    } else {
      const spreadStart = prefs.firstPageAlone ? (page === 1 ? 0 : 1 + 2 * Math.floor((page - 2) / 2)) : 2 * Math.floor((page - 1) / 2);
      const indices = prefs.mode === 'double' ? (prefs.firstPageAlone && page === 1 ? [0] : [spreadStart, spreadStart + 1]) : [page - 1];
      if (prefs.mode === 'double' && prefs.direction === 'rtl') indices.reverse();
      indices.filter(i => i < total).forEach(i => box.append(image(i)));
    }
    update();
  }
  function go(delta) { if (!data) return; const step = prefs.mode === 'double' && !(prefs.firstPageAlone && page === 1) ? 2 : 1; const target = Math.max(1, Math.min(total, page + delta * step)); if (target === page) return; page = target; if (prefs.mode === 'vertical') { $('pages').querySelector(`[data-page="${page}"]`)?.scrollIntoView({ behavior: 'smooth' }); update(); } else render(); }
  function renderChapters() {
    const term = $('chapterSearch').value.trim().toLocaleLowerCase('pt-BR');
    $('chapterList').replaceChildren(...data.chapters.filter(c => `${c.numero} ${c.titulo} ${c.volume}`.toLocaleLowerCase('pt-BR').includes(term)).map(c => { const a = document.createElement('a'); a.href = urlFor(c); a.textContent = `${c.volume ? `Vol. ${c.volume} · ` : ''}Cap. ${c.numero || 'especial'}${c.titulo ? ` · ${c.titulo}` : ''}`; if (c.id === chapterId) a.setAttribute('aria-current', 'page'); return a; }));
  }
  async function init() {
    applyPrefs();
    if (!match) { notice('Endereço de leitura inválido.'); return; }
    $('back').href = `/mangas/${slug}`; $('finishedBack').href = $('back').href;
    try {
      const response = await fetch(`/api/leitura?slug=${encodeURIComponent(slug)}&capitulo=${encodeURIComponent(chapterId)}`);
      const result = await response.json(); if (!response.ok) throw new Error(result.error || 'Capítulo indisponível.');
      data = result; total = data.pageCount;
      const requested = Number(new URLSearchParams(location.search).get('pagina'));
      const saved = readProgress(data.mangaId);
      page = Number.isInteger(requested) && requested > 0 ? requested : saved?.chapterId === chapterId ? saved.page : 1;
      const title = data.tituloObra || 'Kokoro Scans';
      document.title = `${title} · Capítulo ${data.chapter.numero || 'especial'} | Kokoro Scans`;
      $('title').textContent = title; $('chapterTitle').textContent = `Capítulo ${data.chapter.numero || 'especial'}${data.chapter.titulo ? ` · ${data.chapter.titulo}` : ''}`;
      $('external').href = $('creditsLink').href = data.chapter.url;
      const order = [...data.chapters].reverse(); const position = order.findIndex(c => c.id === chapterId);
      const next = order[position + 1], previous = order[position - 1];
      $('nextChapter').hidden = !next; if (next) $('nextChapter').href = urlFor(next);
      $('previousChapter').hidden = !previous; if (previous) $('previousChapter').href = urlFor(previous);
      $('finishedText').textContent = next ? 'Continue a leitura no próximo capítulo.' : 'Você está em dia com esta obra!';
      notice(''); renderChapters(); render();
    } catch (error) { notice(error.message); $('pages').replaceChildren(); }
  }
  $('prev').onclick = () => go(-1); $('next').onclick = () => go(1);
  $('progress').oninput = e => { page = Number(e.target.value); render(); };
  $('settingsButton').onclick = () => { $('settings').hidden = false; $('chaptersPanel').hidden = true; };
  $('closeSettings').onclick = () => { $('settings').hidden = true; };
  $('chaptersButton').onclick = () => { $('chaptersPanel').hidden = false; $('settings').hidden = true; };
  $('closeChapters').onclick = () => { $('chaptersPanel').hidden = true; };
  $('chapterSearch').oninput = () => data && renderChapters();
  for (const key of ['mode','direction','quality','fit','background','rightTap','tapSides','firstPageAlone','hideControls','maxWidth','gap']) $(key).addEventListener(key === 'maxWidth' || key === 'gap' ? 'input' : 'change', () => {
    prefs[key] = ['tapSides','firstPageAlone','hideControls'].includes(key) ? $(key).checked : ['maxWidth','gap'].includes(key) ? Number($(key).value) : $(key).value;
    try { localStorage.setItem('kokoro-reader-settings', JSON.stringify(prefs)); } catch (_) {}
    applyPrefs(); if (data && ['mode','direction','quality','firstPageAlone'].includes(key)) render();
  });
  $('fullscreen').onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); };
  $('reset').onclick = () => { prefs = { ...defaults }; localStorage.setItem('kokoro-reader-settings', JSON.stringify(prefs)); applyPrefs(); render(); };
  $('share').onclick = async () => { const url = location.href; try { if (navigator.share) await navigator.share({ title: document.title, url }); else { await navigator.clipboard.writeText(url); notice('Link copiado.'); } } catch (_) {} };
  $('pages').addEventListener('click', e => {
    if (!data || e.target.closest('button,a')) return;
    const rect = $('pages').getBoundingClientRect(); const x = (e.clientX - rect.left) / rect.width;
    if (x >= 0.4 && x <= 0.6) { document.body.classList.toggle('controls-visible'); return; }
    if (!prefs.tapSides || prefs.mode === 'vertical') return;
    const rightAction = prefs.rightTap === 'auto' ? (prefs.direction === 'rtl' ? -1 : 1) : prefs.rightTap === 'next' ? 1 : -1;
    go(x > 0.6 ? rightAction : -rightAction);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeSelects(); $('settings').hidden = $('chaptersPanel').hidden = true; return; } if (/INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName) || document.activeElement?.closest('#settings, #chaptersPanel') || e.altKey || e.ctrlKey || e.metaKey) return; if (!data || prefs.mode === 'vertical') return; const map = { ArrowRight: prefs.direction === 'rtl' ? -1 : 1, ArrowLeft: prefs.direction === 'rtl' ? 1 : -1 }; if (map[e.key]) { e.preventDefault(); go(map[e.key]); } if (e.key === 'Home') { e.preventDefault(); page = 1; render(); } if (e.key === 'End') { e.preventDefault(); page = total; render(); } });
  enhanceSelects();
  init();
})();
