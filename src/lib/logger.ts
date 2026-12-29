const isDev = (): boolean => Boolean(import.meta.env?.DEV);

export const dsLogger = {
  warn(message: string, ...args: unknown[]): void {
    if (isDev()) {
      console.warn(`[design-system.vue] ${message}`, ...args);
    }
  },
  error(message: string, ...args: unknown[]): void {
    if (isDev()) {
      console.error(`[design-system.vue] ${message}`, ...args);
    }
  },
};
