import { expect, test } from "@playwright/test";

const routes = ["/", "/work", "/cv", "/contact", "/missing"] as const;

function getForbiddenAddress(): string {
  return (
    process.env.CONTACT_TO_EMAIL ||
    process.env.PRIVACY_EMAIL ||
    ""
  )
    .trim()
    .toLowerCase();
}

function assertCleanPayload(body: string, label: string, address: string) {
  const lower = body.toLowerCase();
  expect(lower, `${label} must not contain mailto:`).not.toContain("mailto:");
  if (address) {
    expect(lower, `${label} must not contain private address`).not.toContain(
      address,
    );
    expect(
      lower,
      `${label} must not contain URL-encoded private address`,
    ).not.toContain(encodeURIComponent(address).toLowerCase());
  }
}

test.describe("Privacy", () => {
  test("no mailto or private address appears in HTML, RSC payload, or client scripts", async ({
    page,
    request,
  }) => {
    const address = getForbiddenAddress();
    const seenScripts = new Set<string>();
    const scriptBodies: Array<{ url: string; text: string }> = [];

    page.on("response", async (response) => {
      const url = response.url();
      const contentType = response.headers()["content-type"] || "";
      if (
        !seenScripts.has(url) &&
        (url.endsWith(".js") || contentType.includes("javascript"))
      ) {
        seenScripts.add(url);
        try {
          const text = await response.text();
          scriptBodies.push({ url, text });
        } catch {
          // Ignore responses whose bodies are unavailable after navigation.
        }
      }
    });

    for (const route of routes) {
      const htmlRes = await request.get(route);
      assertCleanPayload(await htmlRes.text(), `HTML ${route}`, address);

      const rscRes = await request.get(route, { headers: { RSC: "1" } });
      assertCleanPayload(await rscRes.text(), `RSC ${route}`, address);

      await page.goto(route, { waitUntil: "networkidle" });
      const domHtml = await page.content();
      assertCleanPayload(domHtml, `DOM ${route}`, address);
    }

    expect(scriptBodies.length).toBeGreaterThan(0);
    for (const script of scriptBodies) {
      assertCleanPayload(script.text, `Script ${script.url}`, address);
    }
  });
});
