/** Colors live in brand/tokens.css. */
export const THEMES = ['merlot', 'fig'] as const;
export type Theme = (typeof THEMES)[number];
