import { expect, test } from "@playwright/test";

// The headers from next.config.ts. Different kinds of responses take different
// routes through Next (a static page, proxy.ts, a route handler, a 404), so one
// of each is checked.
const addresses = [
  ["a page", "/en"],
  ["a page with a form", "/en/contact"],
  ["a not-found page", "/en/this-page-does-not-exist"],
  ["an unknown animal (rewritten by proxy.ts)", "/en/animals/no-such-animal"],
  ["a file", "/robots.txt"],
] as const;

for (const [name, address] of addresses) {
  test(`${name} is sent with the security headers`, async ({ request }) => {
    const headers = (await request.get(address)).headers();

    expect(headers["content-security-policy"]).toBe("frame-ancestors 'none'");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(headers["permissions-policy"]).toContain("camera=()");
    expect(headers).not.toHaveProperty("x-powered-by");
  });
}
