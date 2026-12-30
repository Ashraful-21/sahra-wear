import { afterEach, describe, expect, it } from "vitest";
import { checkRateLimit, resetRateLimitBuckets } from "./rate-limit";

afterEach(() => {
  resetRateLimitBuckets();
});

describe("sliding-window rate limiter", () => {
  it("allows requests within limit and blocks once exceeded", () => {
    const now = 1_000_000;
    expect(checkRateLimit("contact:1.2.3.4", 2, 60_000, now).allowed).toBe(true);
    expect(checkRateLimit("contact:1.2.3.4", 2, 60_000, now).allowed).toBe(true);
    const blocked = checkRateLimit("contact:1.2.3.4", 2, 60_000, now);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });

  it("resets window after windowMs elapses", () => {
    const now = 1_000_000;
    checkRateLimit("track:1.2.3.4", 1, 60_000, now);
    expect(checkRateLimit("track:1.2.3.4", 1, 60_000, now).allowed).toBe(false);
    expect(checkRateLimit("track:1.2.3.4", 1, 60_000, now + 60_001).allowed).toBe(
      true,
    );
  });
});
