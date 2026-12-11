export interface LazyStore<T> {
  /** Creates the value on first call, then returns it. Stable between updates. */
  getSnapshot: () => T;
  subscribe: (listener: () => void) => () => void;
  /** Applies a pure update. Returning the same reference is a no-op and notifies nobody. */
  update: (updater: (current: T) => T) => void;
}

/**
 * A tiny external store shaped for React's useSyncExternalStore. The initial value is
 * created lazily on first read, so importing this module never runs the initializer
 * (important on the server, where browser-only state must not be created).
 */
export function createLazyStore<T>(initialize: () => T): LazyStore<T> {
  let current: { value: T } | null = null;
  const listeners = new Set<() => void>();

  const getSnapshot = () => {
    if (current === null) current = { value: initialize() };
    return current.value;
  };

  return {
    getSnapshot,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    update(updater) {
      const previous = getSnapshot();
      const next = updater(previous);
      if (Object.is(next, previous)) return;
      current = { value: next };
      for (const listener of [...listeners]) listener();
    },
  };
}
