import { describe, expect, it, vi } from 'vitest';
import { ApiError, getDrift, getHealth, getReviews, getStats, predict } from './client.js';

describe('client API (mocks)', () => {
  it('getStats : total cohérent avec la répartition et la chronologie', async () => {
    const s = await getStats();
    const { positif, neutre, negatif } = s.distribution;
    expect(positif + neutre + negatif).toBe(s.total);
    const weekly = s.timeline.reduce((n, w) => n + w.positif + w.neutre + w.negatif, 0);
    expect(weekly).toBe(s.total);
    expect(s.total).toBeGreaterThanOrEqual(40);
  });

  it('getReviews : filtre par sentiment', async () => {
    const r = await getReviews({ sentiment: 'negatif', limit: 50 });
    expect(r.total).toBeGreaterThan(0);
    expect(r.items.every((x) => x.sentiment === 'negatif')).toBe(true);
  });

  it("getReviews : filtre par aspect et par sentiment de l'aspect", async () => {
    const r = await getReviews({ aspect: 'service', aspect_sentiment: 'negatif', limit: 50 });
    expect(r.total).toBeGreaterThan(0);
    expect(
      r.items.every((x) => x.aspects.some((a) => a.aspect === 'service' && a.sentiment === 'negatif')),
    ).toBe(true);
  });

  it('getReviews : recherche insensible aux accents et à la casse', async () => {
    const r = await getReviews({ q: 'ELEVES' });
    expect(r.items.some((x) => x.text.toLowerCase().includes('élevés'))).toBe(true);
  });

  it('getReviews : pagination', async () => {
    const p1 = await getReviews({ page: 1, limit: 10 });
    const p2 = await getReviews({ page: 2, limit: 10 });
    expect(p1.items).toHaveLength(10);
    expect(p1.items[0].id).not.toBe(p2.items[0].id);
    expect(p2.total).toBe(p1.total);
  });

  it('getReviews : tri par confiance croissante', async () => {
    const r = await getReviews({ sort: 'confiance_asc', limit: 20 });
    const c = r.items.map((x) => x.confidence);
    expect(c).toEqual([...c].sort((a, b) => a - b));
  });

  it("predict : renvoie le contrat et ajoute l'avis à la liste", async () => {
    const before = (await getReviews()).total;
    const res = await predict({
      text: "La nourriture était excellente, mais nous avons beaucoup attendu et le serveur n'était pas très accueillant.",
      rating: 2,
    });
    expect(res.sentiment).toBe('negatif');
    expect(res.aspects).toEqual(
      expect.arrayContaining([
        { aspect: 'nourriture', sentiment: 'positif' },
        { aspect: 'service', sentiment: 'negatif' },
      ]),
    );
    expect(res.explanation.top_words.length).toBeGreaterThan(0);
    expect((await getReviews()).total).toBe(before + 1);
  });

  it('predict : refuse un texte vide ou une note invalide', async () => {
    await expect(predict({ text: '   ' })).rejects.toMatchObject({ name: 'ApiError', status: 422, code: 'validation' });
    await expect(predict({ text: 'Super repas', rating: 9 })).rejects.toMatchObject({ status: 422 });
  });

  it('mock_error : erreur simulée sur une seule route', async () => {
    sessionStorage.setItem('mock_error', 'stats');
    await expect(getStats()).rejects.toBeInstanceOf(ApiError);
    await expect(getReviews()).resolves.toBeTruthy();
  });

  it('getDrift : scénarios ok, warning et alert', async () => {
    for (const scenario of ['ok', 'warning', 'alert']) {
      sessionStorage.setItem('mock_drift', scenario);
      const d = await getDrift();
      expect(d.status).toBe(scenario);
      expect(d.features).toHaveLength(7);
    }
    expect((await getDrift()).retrain_recommended).toBe(true);
  });

  it('getHealth : état simulé', async () => {
    expect((await getHealth()).status).toBe('ok');
    sessionStorage.setItem('mock_health', 'degraded');
    expect((await getHealth()).status).toBe('degraded');
  });
});

describe('client API (réseau réel)', () => {
  async function loadRealClient() {
    vi.stubEnv('VITE_USE_MOCK', 'false');
    vi.resetModules();
    return import('./client.js');
  }
  const res = (status, body) => ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => {
      if (body instanceof Error) throw body;
      return body;
    },
  });
  const hangingFetch = () =>
    vi.fn(
      (url, { signal }) =>
        new Promise((_, reject) => {
          const abort = () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' }));
          if (signal.aborted) abort();
          else signal.addEventListener('abort', abort);
        }),
    );

  it('erreur réseau : message clair en français', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')));
    const api = await loadRealClient();
    const err = await api.getStats().catch((e) => e);
    expect(err).toBeInstanceOf(api.ApiError);
    expect(err).toMatchObject({ code: 'network' });
    expect(err.message).toMatch(/Impossible de joindre le serveur/);
  });

  it('erreur 500 sans corps JSON : message générique', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(res(500, new SyntaxError('x'))));
    const api = await loadRealClient();
    await expect(api.getStats()).rejects.toMatchObject({ status: 500, code: 'http' });
    await expect(api.getStats()).rejects.toThrow(/Le serveur a rencontré une erreur/);
  });

  it('erreur avec detail texte : message du serveur', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(res(503, { detail: 'Aucune analyse de dérive disponible.' })));
    const api = await loadRealClient();
    await expect(api.getDrift()).rejects.toThrow('Aucune analyse de dérive disponible.');
  });

  it('erreur 422 avec detail structuré (FastAPI) : message générique', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(res(422, { detail: [{ msg: 'x' }] })));
    const api = await loadRealClient();
    await expect(api.predict({ text: 'abc' })).rejects.toThrow('Les données envoyées sont invalides.');
  });

  it('réponse 200 non JSON (page HTML) : réponse invalide', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(res(200, new SyntaxError('Unexpected token <'))));
    const api = await loadRealClient();
    await expect(api.getStats()).rejects.toMatchObject({ code: 'invalid' });
  });

  it('réponse JSON de mauvaise forme : réponse invalide', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(res(200, { total: 'beaucoup' })));
    const api = await loadRealClient();
    await expect(api.getStats()).rejects.toMatchObject({ name: 'ApiError', code: 'invalid' });
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(res(200, null)));
    await expect(api.getHealth()).rejects.toMatchObject({ code: 'invalid' });
  });

  it('réponse valide : paramètres vides ignorés dans la requête', async () => {
    const fetchMock = vi.fn().mockResolvedValue(res(200, { items: [], total: 0, page: 2 }));
    vi.stubGlobal('fetch', fetchMock);
    const api = await loadRealClient();
    const data = await api.getReviews({ page: 2, sentiment: 'negatif', aspect: '' });
    expect(data).toEqual({ items: [], total: 0, page: 2 });
    const url = new URL(fetchMock.mock.calls[0][0]);
    expect(url.pathname).toBe('/api/reviews');
    expect(url.searchParams.get('sentiment')).toBe('negatif');
    expect(url.searchParams.has('aspect')).toBe(false);
  });

  it('predict : envoie un POST JSON avec la note convertie en nombre', async () => {
    const body = {
      id: 'rev_1',
      sentiment: 'positif',
      confidence: 0.9,
      aspects: [],
      created_at: '2026-10-07T10:00:00Z',
    };
    const fetchMock = vi.fn().mockResolvedValue(res(200, body));
    vi.stubGlobal('fetch', fetchMock);
    const api = await loadRealClient();
    await api.predict({ text: 'Très bon repas', rating: '4' });
    const [, init] = fetchMock.mock.calls[0];
    expect(init.method).toBe('POST');
    expect(JSON.parse(init.body)).toEqual({ text: 'Très bon repas', rating: 4 });
  });

  it('délai dépassé : erreur « timeout »', async () => {
    vi.stubGlobal('fetch', hangingFetch());
    const api = await loadRealClient();
    vi.useFakeTimers();
    try {
      const assertion = expect(api.getStats()).rejects.toMatchObject({ code: 'timeout' });
      await vi.advanceTimersByTimeAsync(15000);
      await assertion;
    } finally {
      vi.useRealTimers();
    }
  });

  it("annulation par l'appelant : AbortError conservée", async () => {
    vi.stubGlobal('fetch', hangingFetch());
    const api = await loadRealClient();
    const controller = new AbortController();
    const promise = api.getStats({ signal: controller.signal });
    controller.abort();
    await expect(promise).rejects.toMatchObject({ name: 'AbortError' });
  });
});
