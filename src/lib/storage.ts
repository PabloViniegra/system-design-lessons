/** Con el almacenamiento bloqueado, `localStorage` lanza un error: la preferencia dura lo que la página. */
const memory = new Map<string, string>();

export function readPreference(key: string) {
	try {
		return localStorage.getItem(key);
	} catch {
		return memory.get(key) ?? null;
	}
}

export function savePreference(key: string, value: string) {
	try {
		localStorage.setItem(key, value);
	} catch {
		memory.set(key, value);
	}
}
