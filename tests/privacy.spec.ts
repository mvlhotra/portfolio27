import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { expect, test, type Response } from "@playwright/test";

const routes = ["/", "/work", "/cv", "/contact", "/missing"] as const;

function requireForbiddenAddress(): string {
  const address = (process.env.PRIVACY_EMAIL ?? "").trim().toLowerCase();
  expect(
    address.length > 0,
    "PRIVACY_EMAIL must be set and non-blank to run the privacy check",
  ).toBe(true);
  return address;
}

function assertCleanPayload(body: string, label: string, address: string) {
  const lower = body.toLowerCase();

  const hasMailto = lower.includes("mailto:");
  expect(hasMailto, `${label} must not contain mailto:`).toBe(false);

  const hasAddress = lower.includes(address);
  expect(
    hasAddress,
    `${label} must not contain the configured private address`,
  ).toBe(false);

  const encoded = encodeURIComponent(address).toLowerCase();
  const hasEncoded = lower.includes(encoded);
  expect(
    hasEncoded,
    `${label} must not contain the URL-encoded private address`,
  ).toBe(false);
}

async function collectEmittedClientJs(dir: string): Promise<string[]> {
  const entries = await readdir(dir, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await collectEmittedClientJs(fullPath)));
    } else if (entry.isFile() && /\.(?:c|m)?js$/i.test(entry.name)) {
      files.push(fullPath);
    }
  }

  return files.sort();
}

test.describe("Privacy", () => {
  test("no mailto or private address appears in HTML, RSC payload, DOM, or emitted client JS", async ({
    page,
    request,
  }) => {
    const address = requireForbiddenAddress();

    // Scan every emitted client JS file from the build output, not only chunks
    // fetched on the visited routes.
    const staticDir = path.resolve(process.cwd(), ".next/static");
    const emittedJsFiles = await collectEmittedClientJs(staticDir);
    expect(
      emittedJsFiles.length > 0,
      "Build output must contain emitted client JS files under .next/static",
    ).toBe(true);

    for (const filePath of emittedJsFiles) {
      const content = await readFile(filePath, "utf8");
      const relPath = path.relative(process.cwd(), filePath);
      assertCleanPayload(content, `Build JS ${relPath}`, address);
    }

    const verifiedScriptUrls = new Set<string>();

    for (const route of routes) {
      const expectedStatus = route === "/missing" ? 404 : 200;

      const htmlRes = await request.get(route);
      expect(
        htmlRes.status() === expectedStatus,
        `HTML ${route} returned status ${htmlRes.status()}`,
      ).toBe(true);
      const htmlText = await htmlRes.text();
      expect(
        htmlText.length > 0,
        `HTML ${route} response body must not be empty`,
      ).toBe(true);
      assertCleanPayload(htmlText, `HTML ${route}`, address);

      const rscRes = await request.get(route, { headers: { RSC: "1" } });
      expect(
        rscRes.status() === expectedStatus,
        `RSC ${route} returned status ${rscRes.status()}`,
      ).toBe(true);
      const rscText = await rscRes.text();
      expect(
        rscText.length > 0,
        `RSC ${route} response body must not be empty`,
      ).toBe(true);
      assertCleanPayload(rscText, `RSC ${route}`, address);

      const routeScriptReads: Array<Promise<void>> = [];
      const onResponse = (response: Response) => {
        const url = response.url();
        const contentType = response.headers()["content-type"] || "";
        const isScript =
          /\.(?:c|m)?js(?:[?#]|$)/i.test(url) ||
          contentType.includes("javascript");

        if (!isScript) return;
        if (response.status() === 304 && verifiedScriptUrls.has(url)) return;

        const readTask = (async () => {
          expect(
            response.ok(),
            `Runtime script ${url} returned status ${response.status()}`,
          ).toBe(true);
          const text = await response.text();
          assertCleanPayload(text, `Runtime script ${url}`, address);
          verifiedScriptUrls.add(url);
        })();
        routeScriptReads.push(readTask);
      };

      page.on("response", onResponse);
      try {
        await page.goto(route, { waitUntil: "networkidle" });
        await Promise.all(routeScriptReads);
      } finally {
        page.off("response", onResponse);
      }

      const domHtml = await page.content();
      expect(
        domHtml.length > 0,
        `DOM ${route} content must not be empty`,
      ).toBe(true);
      assertCleanPayload(domHtml, `DOM ${route}`, address);
    }

    expect(
      verifiedScriptUrls.size > 0,
      "Visited routes must load and verify client scripts",
    ).toBe(true);
  });
});
