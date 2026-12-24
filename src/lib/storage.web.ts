// Browser version, used only for `npm run web` test runs
export const save = async (key: string, value: string) => { localStorage.setItem(`phomin.${key}`, value); };
export const load = async (key: string) => localStorage.getItem(`phomin.${key}`);
export const remove = async (key: string) => { localStorage.removeItem(`phomin.${key}`); };
