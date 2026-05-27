import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";
import { installAnimationFrameMock, resetTestMocks } from "@/test/router-mocks";

import { AIRPORTS, AIRLINES, FLIGHTS, PENDING_IMPORTS } from "@/lib/data/seed";

vi.mock("next-auth/react", () => ({
  SessionProvider: ({ children }: { children: React.ReactNode }) => children,
  signIn: vi.fn(),
  signOut: vi.fn(),
  useSession: vi.fn(() => ({ data: null, status: "unauthenticated" })),
}));

vi.mock("@/auth", () => ({
  auth: vi.fn(async () => null),
}));

function mockFetchResponse(data: unknown, ok = true) {
  return Promise.resolve(
    new Response(JSON.stringify(data), {
      status: ok ? 200 : 401,
      headers: { "Content-Type": "application/json" },
    }),
  );
}

vi.stubGlobal(
  "fetch",
  vi.fn(async (input: RequestInfo) => {
    const url = typeof input === "string" ? input : input.url;
    if (url.includes("/api/flights")) return mockFetchResponse(FLIGHTS);
    if (url.includes("/api/reference")) return mockFetchResponse({ airports: AIRPORTS, airlines: AIRLINES });
    if (url.includes("/api/imports/pending")) return mockFetchResponse(PENDING_IMPORTS);
    if (url.includes("/api/imports/")) return mockFetchResponse({ ok: true });
    if (url.includes("/api/integrations/gmail/scan")) return mockFetchResponse({ jobId: "demo" });
    if (url.includes("/api/auth/signout")) return mockFetchResponse({ ok: true });
    if (url.includes("/api/auth/demo/signin")) return mockFetchResponse({ ok: true });
    return mockFetchResponse({});
  }),
);

vi.mock("next/navigation", async () => {
  const { mockPush, mockReplace, mockPrefetch, mockBack, mockRefresh, mockUsePathname, mockUseSearchParams } =
    await import("@/test/router-mocks");
  return {
    useRouter: vi.fn(() => ({
      push: mockPush,
      replace: mockReplace,
      prefetch: mockPrefetch,
      back: mockBack,
      refresh: mockRefresh,
    })),
    usePathname: mockUsePathname,
    useSearchParams: mockUseSearchParams,
  };
});

class MockResizeObserver {
  private cb: ResizeObserverCallback;

  constructor(cb: ResizeObserverCallback) {
    this.cb = cb;
  }

  observe(target: Element) {
    const rect = { width: 560, height: 560, top: 0, left: 0, right: 560, bottom: 560, x: 0, y: 0, toJSON: () => ({}) };
    Object.defineProperty(target, "getBoundingClientRect", {
      configurable: true,
      value: () => rect,
    });
    Object.defineProperty(target, "clientWidth", {
      configurable: true,
      value: 560,
    });
    Object.defineProperty(target, "clientHeight", {
      configurable: true,
      value: 560,
    });
    this.cb([{ target } as ResizeObserverEntry], this);
  }

  disconnect() {}
  unobserve() {}
}

global.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;

installAnimationFrameMock();

if (!HTMLElement.prototype.setPointerCapture) {
  HTMLElement.prototype.setPointerCapture = vi.fn();
}
if (!HTMLElement.prototype.releasePointerCapture) {
  HTMLElement.prototype.releasePointerCapture = vi.fn();
}

const storage: Record<string, string> = {};
vi.stubGlobal("localStorage", {
  getItem: (key: string) => storage[key] ?? null,
  setItem: (key: string, value: string) => {
    storage[key] = value;
  },
  removeItem: (key: string) => {
    delete storage[key];
  },
  clear: () => {
    for (const key of Object.keys(storage)) delete storage[key];
  },
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.unstubAllEnvs();
  resetTestMocks();
});
