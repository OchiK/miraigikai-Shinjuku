import { afterEach, describe, expect, it, vi } from "vitest";
import { GET } from "./route";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("llms.txt の取得", () => {
  it("ステージング環境では本文を返さず404にする", async () => {
    vi.stubEnv("VERCEL_TARGET_ENV", "staging");
    const response = await GET();
    expect(response.status).toBe(404);
    expect(await response.text()).toBe("");
  });
});
