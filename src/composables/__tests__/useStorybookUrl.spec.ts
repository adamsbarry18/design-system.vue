import { describe, expect, it, vi, afterEach } from 'vitest';
import { getStorybookUrl, openStorybook } from '../useStorybookUrl';

describe('useStorybookUrl', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('pointe vers le serveur local en développement', () => {
    expect(getStorybookUrl()).toBe('http://localhost:6006');
  });

  it('ouvre Storybook quand le ping réussit', async () => {
    const open = vi.fn();
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({}));
    vi.stubGlobal('open', open);

    await expect(openStorybook()).resolves.toBe(true);
    expect(open).toHaveBeenCalledWith('http://localhost:6006', '_blank', 'noopener,noreferrer');
  });

  it('retourne false si Storybook ne répond pas', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    const open = vi.fn();
    vi.stubGlobal('open', open);

    await expect(openStorybook()).resolves.toBe(false);
    expect(open).not.toHaveBeenCalled();
  });
});
