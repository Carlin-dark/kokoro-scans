const test = require('node:test');
const assert = require('node:assert/strict');

test('pagina o feed, filtra o grupo e deduplica republicações', async () => {
  const group = '29c3077c-7a2c-4feb-bcf4-e02d65dfefd4';
  const manga = '3288fb04-f66f-4fb0-b23a-0461321bfff9';
  const chapter = (number, groups = [group], publishAt = '2026-01-01T00:00:00Z') => ({
    id: `00000000-0000-0000-0000-${String(number + 1).padStart(12, '0')}`,
    attributes: { chapter: String(number), title: '', volume: '1', translatedLanguage: 'pt-br', publishAt, readableAt: publishAt, isUnavailable: false, pages: 10, externalUrl: null },
    relationships: [{ type: 'manga', id: manga }, ...groups.map(id => ({ type: 'scanlation_group', id }))],
  });
  const items = Array.from({ length: 101 }, (_, i) => chapter(i + 1));
  items.push(chapter(1));
  items.push(chapter(102, ['11111111-1111-1111-1111-111111111111']));
  items.push(chapter(103, [group], '2999-01-01T00:00:00Z'));
  const originalFetch = global.fetch;
  const offsets = [];
  global.fetch = async url => {
    const parsed = new URL(url);
    if (parsed.pathname === '/chapter') {
      const offset = Number(parsed.searchParams.get('offset'));
      offsets.push(offset);
      return { ok: true, json: async () => ({ result: 'ok', data: items.slice(offset, offset + 100), total: items.length }) };
    }
    return { ok: true, json: async () => ({ result: 'ok', data: [{
      id: manga,
      attributes: { title: { en: 'Test' }, description: { en: 'English synopsis' }, tags: [], status: 'ongoing' },
      relationships: [{ type: 'cover_art', attributes: { fileName: 'cover.jpg' } }],
    }] }) };
  };
  try {
    delete require.cache[require.resolve('../api/_mangadex')];
    const api = require('../api/_mangadex');
    const chapters = await api.chapters();
    assert.deepEqual(offsets, [0, 100]);
    assert.equal(chapters.length, 101);
    assert.equal(chapters.filter(c => c.numero === '1').length, 1);
    const catalog = await api.catalog();
    assert.equal(catalog.length, 1);
    assert.equal(catalog[0].capitulos, 101);
    assert.equal(catalog[0].ultimoCapitulo, '101');
    assert.equal(catalog[0].sinopse.startsWith('O Templo'), true);
    assert.equal(catalog[0].pagina, '/mangas/jukai.html');
    assert.match(catalog[0].capa, /^\/api\/capa\?manga=/);
  } finally { global.fetch = originalFetch; }
});

test('inclui projetos cadastrados sem capítulos no catálogo', async () => {
  const mangaIds = [
    'a08d63ba-c412-4a7b-94b8-ef65bf2e2a30',
    'd1999bfa-ca58-4d90-b80f-8380b47057e7',
    '9f652434-2d30-49b0-9375-ba07de981c70',
  ];
  const originalFetch = global.fetch;
  global.fetch = async url => {
    const parsed = new URL(url);
    if (parsed.pathname === '/chapter') return { ok: true, json: async () => ({ result: 'ok', data: [], total: 0 }) };
    const ids = parsed.searchParams.getAll('ids[]');
    return { ok: true, json: async () => ({
      result: 'ok',
      data: ids.map(id => ({
        id,
        attributes: { title: { en: 'Test' }, description: {}, tags: [], status: 'ongoing' },
        relationships: [],
      })),
    }) };
  };
  try {
    delete require.cache[require.resolve('../api/_mangadex')];
    const api = require('../api/_mangadex');
    const catalog = await api.catalog();
    for (const id of mangaIds) {
      const project = catalog.find(item => item.id === id);
      assert.ok(project, `expected project ${id} in catalog`);
      assert.equal(project.capitulos, 0);
    }
  } finally {
    global.fetch = originalFetch;
    delete require.cache[require.resolve('../api/_mangadex')];
  }
});
