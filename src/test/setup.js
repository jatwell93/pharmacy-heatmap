import "@testing-library/jest-dom/vitest";
import { vi } from "vitest";

// jsdom does not implement scrollIntoView. Test-only stub, as a mock so tests can assert calls.
if (!Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = vi.fn();
}

if (!globalThis.requestAnimationFrame) {
  globalThis.requestAnimationFrame = (callback) => setTimeout(() => callback(performance.now()), 0);
  globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
}

if (!globalThis.PointerEvent) {
  class TestPointerEvent extends MouseEvent {
    constructor(type, properties = {}) {
      super(type, properties);
      Object.defineProperty(this, "pointerId", { value: properties.pointerId ?? 1 });
      Object.defineProperty(this, "pointerType", { value: properties.pointerType ?? "mouse" });
      Object.defineProperty(this, "isPrimary", { value: properties.isPrimary ?? true });
    }
  }
  globalThis.PointerEvent = TestPointerEvent;
}
