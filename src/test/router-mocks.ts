import { vi } from "vitest";

export const mockPush = vi.fn();
export const mockReplace = vi.fn();
export const mockPrefetch = vi.fn();
export const mockBack = vi.fn();
export const mockRefresh = vi.fn();
export const mockUsePathname = vi.fn(() => "/");
export const mockUseSearchParams = vi.fn(() => new URLSearchParams());

const rafCallbacks = new Map<number, FrameRequestCallback>();
let nextRafId = 0;

export function flushRaf(time = 0) {
  const pending = [...rafCallbacks.entries()];
  rafCallbacks.clear();
  for (const [, cb] of pending) cb(time);
}

export function installAnimationFrameMock() {
  vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
    nextRafId += 1;
    rafCallbacks.set(nextRafId, cb);
    return nextRafId;
  });

  vi.stubGlobal("cancelAnimationFrame", (id: number) => {
    rafCallbacks.delete(id);
  });
}

export function resetTestMocks() {
  mockPush.mockClear();
  mockReplace.mockClear();
  mockPrefetch.mockClear();
  mockBack.mockClear();
  mockRefresh.mockClear();
  mockUseSearchParams.mockReset();
  mockUseSearchParams.mockReturnValue(new URLSearchParams());
  rafCallbacks.clear();
  nextRafId = 0;
}
