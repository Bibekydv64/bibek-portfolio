const memoryStorage = new Map();

function getPlatformStorage() {
  return typeof window !== "undefined" ? window.localStorage : null;
}

export const storageService = {
  async get(key) {
    const errors = [];
    if (typeof window !== "undefined" && window.storage?.get) {
      try {
        const stored = await window.storage.get(key);
        if (stored?.value !== undefined) return stored;
      } catch (error) {
        errors.push(error);
      }
    }

    let local=null;
    try {
      local=getPlatformStorage();
    } catch (error) {
      errors.push(error);
    }
    if (local) {
      try {
        const value = local.getItem(key);
        if (value !== null) return { key, value };
      } catch (error) {
        errors.push(error);
      }
    }

    if (memoryStorage.has(key)) return { key, value: memoryStorage.get(key) };
    if (errors.length) throw new Error("Browser storage could not be read.");
    return null;
  },

  async set(key, value) {
    let persisted = false;
    const errors = [];

    if (typeof window !== "undefined" && window.storage?.set) {
      try {
        await window.storage.set(key, value);
        persisted = true;
      } catch (error) {
        errors.push(error);
      }
    }

    let local=null;
    try {
      local=getPlatformStorage();
    } catch (error) {
      errors.push(error);
    }
    if (local) {
      try {
        local.setItem(key, value);
        persisted = true;
      } catch (error) {
        errors.push(error);
      }
    }

    memoryStorage.set(key, value);
    if (!persisted && errors.length) throw new Error("Browser storage could not be written.");
    return persisted;
  },
};
