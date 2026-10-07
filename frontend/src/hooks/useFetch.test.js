import { renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import useFetch from './useFetch';

describe('useFetch', () => {
  it('passe de loading à success', async () => {
    const fn = vi.fn().mockResolvedValue({ ok: 1 });
    const { result } = renderHook(() => useFetch(fn));
    expect(result.current.status).toBe('loading');
    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.data).toEqual({ ok: 1 });
  });

  it('expose l’erreur et permet de recharger', async () => {
    const fn = vi.fn().mockRejectedValueOnce(new Error('boum')).mockResolvedValueOnce('ok');
    const { result } = renderHook(() => useFetch(fn));
    await waitFor(() => expect(result.current.status).toBe('error'));
    expect(result.current.error.message).toBe('boum');
    result.current.reload();
    await waitFor(() => expect(result.current.status).toBe('success'));
    expect(result.current.data).toBe('ok');
  });

  it('keepPrevious conserve les données pendant le rechargement', async () => {
    const first = vi.fn().mockResolvedValue('A');
    let release;
    const second = vi.fn(
      () =>
        new Promise((resolve) => {
          release = resolve;
        }),
    );
    const { result, rerender } = renderHook(({ fn }) => useFetch(fn, { keepPrevious: true }), {
      initialProps: { fn: first },
    });
    await waitFor(() => expect(result.current.status).toBe('success'));
    rerender({ fn: second });
    expect(result.current.status).toBe('loading');
    expect(result.current.data).toBe('A');
    release('B');
    await waitFor(() => expect(result.current.data).toBe('B'));
  });
});
