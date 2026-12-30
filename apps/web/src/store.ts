export const store = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch { /* private browsing */ } };
