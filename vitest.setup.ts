import { beforeEach, vi } from "vitest";
import { clearAllReminders, resetNotificationPresenter } from "@/lib/reminders";

class LocalStorageMock {
  private store = new Map<string, string>();

  get length() {
    return this.store.size;
  }

  clear() {
    this.store.clear();
  }

  getItem(key: string) {
    return this.store.get(key) ?? null;
  }

  setItem(key: string, value: string) {
    this.store.set(key, value);
  }

  removeItem(key: string) {
    this.store.delete(key);
  }

  key(index: number) {
    return [...this.store.keys()][index] ?? null;
  }
}

beforeEach(() => {
  vi.stubGlobal("localStorage", new LocalStorageMock());
  clearAllReminders();
  resetNotificationPresenter();
});
