import { describe, expect, it, vi } from "vitest";
import { createLazyStore } from "./lazy-store";
 
describe("createLazyStore", () => {
  it("does not run the initializer until the first read", () => {
    const initialize = vi.fn(() => 1);
    const store = createLazyStore(initialize);
    expect(initialize).not.toHaveBeenCalled();
    expect(store.getSnapshot()).toBe(1);
    store.getSnapshot();
    expect(initialize).toHaveBeenCalledTimes(1);
  });

  it("returns a stable snapshot between updates", () => {
    const store = createLazyStore(() => ({ n: 1 }));
    expect(store.getSnapshot()).toBe(store.getSnapshot());
  });

  it("applies updates and notifies subscribers", () => {
    const store = createLazyStore(() => 1);
    const listener = vi.fn();
    store.subscribe(listener);
    store.update((n) => n + 1);
    expect(store.getSnapshot()).toBe(2);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("initializes before applying an update that happens first", () => {
    const store = createLazyStore(() => 10);
    store.update((n) => n + 5);
    expect(store.getSnapshot()).toBe(15);
  });

  it("does not notify when the updater returns the same value", () => {
    const state = { n: 1 };
    const store = createLazyStore(() => state);
    const listener = vi.fn();
    store.subscribe(listener);
    store.update((s) => s);
    expect(listener).not.toHaveBeenCalled();
  });

  it("lets subscribers read the new value from inside the listener", () => {
    const store = createLazyStore(() => 1);
    let seen = 0;
    store.subscribe(() => {
      seen = store.getSnapshot();
    });
    store.update(() => 7);
    expect(seen).toBe(7);
  });

  it("stops notifying after unsubscribe", () => {
    const store = createLazyStore(() => 1);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    unsubscribe();
    store.update((n) => n + 1);
    expect(listener).not.toHaveBeenCalled();
  });

  it("notifies every subscriber", () => {
    const store = createLazyStore(() => 0);
    const a = vi.fn();
    const b = vi.fn();
    store.subscribe(a);
    store.subscribe(b);
    store.update(() => 1);
    expect(a).toHaveBeenCalledTimes(1);
    expect(b).toHaveBeenCalledTimes(1);
  });
});
