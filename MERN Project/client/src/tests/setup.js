import '@testing-library/jest-dom';

function createMemoryStorage() {
  const store = new Map();
  return {
    getItem: (key) => (store.has(key) ? store.get(key) : null),
    setItem: (key, val) => store.set(key, String(val)),
    removeItem: (key) => store.delete(key),
    clear: () => store.clear(),
  };
}

if (!window.localStorage) {
  Object.defineProperty(window, 'localStorage', {
    writable: true,
    value: createMemoryStorage(),
  });
}

if (!window.sessionStorage) {
  Object.defineProperty(window, 'sessionStorage', {
    writable: true,
    value: createMemoryStorage(),
  });
}

if (!window.matchMedia) {
  Object.defineProperty(window, 'matchMedia', {
    writable: true,
    value: (query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => false,
    }),
  });
}
