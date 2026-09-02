const STORYBOOK_DEV_URL = 'http://localhost:6006';
const STORYBOOK_PROD_URL = '/storybook/';

export function getStorybookUrl(): string {
  return import.meta.env.DEV ? STORYBOOK_DEV_URL : STORYBOOK_PROD_URL;
}

export async function openStorybook(event?: Event): Promise<boolean> {
  const url = getStorybookUrl();

  if (!import.meta.env.DEV) {
    if (event) {
      return true;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
    return true;
  }

  event?.preventDefault();

  try {
    await fetch(url, { mode: 'no-cors', signal: AbortSignal.timeout(1500) });
    window.open(url, '_blank', 'noopener,noreferrer');
    return true;
  } catch {
    return false;
  }
}

export function useStorybookUrl() {
  return {
    storybookUrl: getStorybookUrl(),
    openStorybook,
  };
}
