import { describe, expect, it, beforeEach } from "vitest";
import { checkRateLimit, resetRateLimitForTests } from "@/lib/security/rateLimit";

function request(ip: string): Request {
  return new Request("http://localhost/api/intake", {
    headers: { "x-forwarded-for": ip },
  });
}

describe("rate limiter", () => {
  beforeEach(() => {
    resetRateLimitForTests();
  });

  it("allows requests under the max", () => {
    const first = checkRateLimit(request("1.1.1.1"), { windowMs: 60_000, max: 2 }, "intake");
    const second = checkRateLimit(request("1.1.1.1"), { windowMs: 60_000, max: 2 }, "intake");
    expect(first.allowed).toBe(true);
    expect(second.allowed).toBe(true);
  });

  it("blocks the third request in the window", () => {
    checkRateLimit(request("2.2.2.2"), { windowMs: 60_000, max: 2 }, "intake");
    checkRateLimit(request("2.2.2.2"), { windowMs: 60_000, max: 2 }, "intake");
    const blocked = checkRateLimit(request("2.2.2.2"), { windowMs: 60_000, max: 2 }, "intake");
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterMs).toBeGreaterThan(0);
  });

  it("isolates counters per hashed IP", () => {
    checkRateLimit(request("3.3.3.3"), { windowMs: 60_000, max: 1 }, "intake");
    const other = checkRateLimit(request("4.4.4.4"), { windowMs: 60_000, max: 1 }, "intake");
    expect(other.allowed).toBe(true);
  });
});
