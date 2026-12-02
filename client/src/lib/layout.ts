export const PAGE_WIDTH = { auth: 420, feed: 600, form: 720, grid: 1080 } as const;

export const centered = (maxWidth: number) =>
  ({ width: '100%', maxWidth, alignSelf: 'center' }) as const;
