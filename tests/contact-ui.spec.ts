import { expect, test, type Page, type Route } from "@playwright/test";

const visitor = {
  name: "Test Visitor",
  email: "visitor@example.test",
  message: "First line\nSecond line",
};

async function fill(page: Page) {
  await page.getByLabel("Name", { exact: true }).fill(visitor.name);
  await page.getByLabel("Email", { exact: true }).fill(visitor.email);
  await page.getByLabel("Message", { exact: true }).fill(visitor.message);
}

function send(page: Page) {
  return page.getByRole("button", { name: "Send message" }).click();
}

test.describe("Contact form", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/contact");
    await expect(page.locator(".theme-flip")).toHaveAttribute("aria-label", /^Switch to /);
  });

  test("starts empty, validates on submit, then rechecks corrected fields", async ({ page }) => {
    const requests: string[] = [];
    await page.route("**/api/contact", (route) => {
      requests.push(route.request().method());
      return route.abort();
    });
    const name = page.getByLabel("Name", { exact: true });
    const email = page.getByLabel("Email", { exact: true });
    const message = page.getByLabel("Message", { exact: true });
    for (const field of [name, email, message]) await expect(field).toHaveValue("");
    await expect(page.locator("form")).toHaveAttribute("method", "post");
    await expect(page.locator("form")).toHaveAttribute("action", "/api/contact");
    await expect(page.locator('[name="website"]')).toHaveAttribute("tabindex", "-1");
    await expect(page.locator('[name="website"]')).not.toBeInViewport();
    await email.fill("invalid");
    await expect(page.locator('[aria-invalid="true"]')).toHaveCount(0);
    await send(page);
    await expect(name).toBeFocused();
    await expect(page.locator('[aria-invalid="true"]')).toHaveCount(3);
    await expect(name).toHaveAccessibleDescription("Enter your name.");
    await expect(email).toHaveAccessibleDescription(
      "Enter an email address I can reply to, like name@example.com.",
    );
    await expect(message).toHaveAccessibleDescription("Write a message before sending.");
    await fill(page);
    await expect(page.locator('[aria-invalid="true"]')).toHaveCount(0);
    await email.clear();
    await expect(email).toHaveAttribute("aria-invalid", "true");
    await send(page);
    await expect(email).toBeFocused();
    expect(requests).toEqual([]);
  });

  test("locks fields and blocks duplicate sends, then thanks and resets", async ({ page }) => {
    const requests: Route[] = [];
    await page.route("**/api/contact", (route) => { requests.push(route); });
    await fill(page);
    await send(page);
    const sending = page.getByRole("button", { name: "Sending…" });
    await expect(sending).toHaveAttribute("aria-disabled", "true");
    await expect(sending).toBeFocused();
    await expect(sending).toHaveCSS("cursor", "progress");
    await expect(page.locator("form")).toHaveAttribute("aria-busy", "true");
    for (const field of await page.getByRole("textbox").all()) await expect(field).not.toBeEditable();
    await page.locator("form").evaluate((form: HTMLFormElement) => form.requestSubmit());
    await page.keyboard.press("Enter");
    await expect.poll(() => requests.length).toBe(1);
    const request = requests[0].request();
    expect(request.method()).toBe("POST");
    expect(request.postDataJSON()).toEqual({ ...visitor, website: "" });
    await requests[0].fulfill({ json: { ok: true } });
    const status = page.locator('main [role="status"]');
    await expect(status).toBeFocused();
    await expect(status).toContainText("Message sent.");
    await expect(status).toContainText(`Thanks, Test. I'll reply to ${visitor.email}.`);
    await expect(page.locator("form")).toHaveCount(0);
    expect(requests).toHaveLength(1);
    await status.getByText("Send another message").click();
    await expect(page.getByLabel("Name", { exact: true })).toBeFocused();
    for (const field of await page.getByRole("textbox").all()) await expect(field).toHaveValue("");
  });

  test("maps server field codes and puts focus on the first rejected field", async ({ page }) => {
    await page.route("**/api/contact", (route) => route.fulfill({
      status: 400, json: { errors: { message: "too_long", email: "invalid" } },
    }));
    await fill(page);
    await send(page);
    await expect(page.getByLabel("Email", { exact: true })).toBeFocused();
    await expect(page.getByLabel("Message", { exact: true })).toHaveAccessibleDescription(
      "Keep your message under 5000 characters.",
    );
    await expect(page.getByLabel("Name", { exact: true })).not.toHaveAttribute("aria-invalid");
  });

  for (const status of [429, 502]) {
    test(`preserves input, explains ${status} and allows a retry`, async ({ page }) => {
      let attempts = 0;
      await page.route("**/api/contact", (route) => ++attempts === 1
        ? route.fulfill({ status, json: { ok: false } })
        : route.fulfill({ json: { ok: true } }));
      await fill(page);
      await send(page);
      const alert = page.locator("form").getByRole("alert");
      await expect(alert).toBeFocused();
      await expect(alert).toContainText("Your message didn't send.");
      await expect(alert).toContainText(status === 429 ? "Wait a few minutes" : "Wait a minute,");
      await expect(alert.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
        "href", "https://linkedin.com/in/mvlhotra",
      );
      for (const [field, value] of Object.entries(visitor)) {
        const input = page.locator(`[name="${field}"]`);
        await expect(input).toBeEditable();
        await expect(input).toHaveValue(value);
      }
      await send(page);
      await expect(page.getByText("Message sent.")).toBeVisible();
      expect(attempts).toBe(2);
    });
  }

  test("network and unreadable responses never claim success", async ({ page }) => {
    const outcomes = [
      (route: Route) => route.abort(),
      (route: Route) => route.fulfill({ body: "<html>" }),
      (route: Route) => route.fulfill({ json: { ok: false } }),
      (route: Route) => route.fulfill({ status: 400, json: { errors: {} } }),
    ];
    let index = 0;
    await page.route("**/api/contact", (route) => outcomes[index++](route));
    await fill(page);
    for (let i = 0; i < outcomes.length; i++) {
      await send(page);
      await expect.poll(() => index).toBe(i + 1);
      await expect(page.locator("form").getByRole("alert")).toBeFocused();
      await expect(page.locator("textarea")).toHaveValue(visitor.message);
    }
  });

  test("times out after 15 seconds with the message still editable", async ({ page }) => {
    await page.clock.install();
    await page.route("**/api/contact", () => {});
    await fill(page);
    await send(page);
    await expect(page.getByText("Sending…")).toBeVisible();
    await page.clock.fastForward(15_000);
    await expect(page.locator("form").getByRole("alert")).toBeFocused();
    await expect(page.locator("textarea")).toBeEditable();
    await expect(page.locator("textarea")).toHaveValue(visitor.message);
  });

  test("keyboard submit moves focus without boxing status blocks while controls keep rings", async ({ page }) => {
    let attempts = 0;
    await page.route("**/api/contact", (route) => ++attempts === 1
      ? route.fulfill({ status: 502, json: { ok: false } })
      : route.fulfill({ json: { ok: true } }));
    await fill(page);
    const submit = page.getByRole("button", { name: "Send message" });
    await submit.focus();
    await page.keyboard.press("Enter");

    const alert = page.locator("form").getByRole("alert");
    await expect(alert).toBeFocused();
    await expect(alert).toHaveCSS("outline-style", "none");

    await page.keyboard.press("Tab");
    const linkedIn = alert.getByRole("link", { name: "LinkedIn" });
    await expect(linkedIn).toBeFocused();
    await expect(linkedIn).toHaveCSS("outline-style", "solid");
    await expect(linkedIn).toHaveCSS("outline-width", "2px");

    await page.keyboard.press("Tab");
    await expect(submit).toBeFocused();
    await expect(submit).toHaveCSS("outline-style", "solid");
    await expect(submit).toHaveCSS("outline-width", "2px");

    await page.keyboard.press("Enter");
    const status = page.locator('main [role="status"]');
    await expect(status).toBeFocused();
    await expect(status).toHaveCSS("outline-style", "none");

    await page.keyboard.press("Tab");
    const again = status.getByRole("link", { name: "Send another message" });
    await expect(again).toBeFocused();
    await expect(again).toHaveCSS("outline-style", "solid");
    await expect(again).toHaveCSS("outline-width", "2px");
  });
});

test("native form posts without a query and returns a server page @nojs", async ({ page }) => {
  await page.goto("/contact");
  await fill(page);
  // Force a validation outcome. The real route can never send mail in this test.
  await page.getByLabel("Email", { exact: true }).fill("invalid");
  const post = page.waitForRequest("**/api/contact");
  await send(page);
  const request = await post;
  expect(request.method()).toBe("POST");
  expect(new URL(request.url()).search).toBe("");
  expect(request.postData()).toContain("message=First+line%0D%0ASecond+line");
  await expect(page).toHaveURL("/contact/result/email");
  await expect(page.locator("main h2")).toHaveText("Your message didn't send.");
  await expect(page.locator("main")).toContainText(
    "Enter an email address I can reply to, like name@example.com.",
  );
  await expect(page.getByRole("navigation")).toBeVisible();
  await page.locator("main").getByRole("link", { name: "Back to the form" }).click();
  await expect(page).toHaveURL("/contact");
});

test("every native outcome page shows its heading, copy and next step @nojs", async ({ page }) => {
  const outcomes = [
    {
      slug: "sent",
      heading: "Message sent.",
      body: "Thanks. I'll reply by email.",
      link: "Send another message",
      linkedIn: false,
    },
    {
      slug: "failed",
      heading: "Your message didn't send.",
      body: "Wait a minute, then send it again from the form. If it fails twice, message me on LinkedIn instead.",
      link: "Back to the form",
      linkedIn: true,
    },
    {
      slug: "limited",
      heading: "Your message didn't send.",
      body: "Too many messages came from this connection in a short time. Wait a few minutes, then send it again, or message me on LinkedIn.",
      link: "Back to the form",
      linkedIn: true,
    },
    {
      slug: "name",
      heading: "Your message didn't send.",
      body: "Enter your name.",
      link: "Back to the form",
      linkedIn: false,
    },
    {
      slug: "email",
      heading: "Your message didn't send.",
      body: "Enter an email address I can reply to, like name@example.com.",
      link: "Back to the form",
      linkedIn: false,
    },
    {
      slug: "message",
      heading: "Your message didn't send.",
      body: "Write a message before sending.",
      link: "Back to the form",
      linkedIn: false,
    },
    {
      slug: "long",
      heading: "Your message didn't send.",
      body: "Keep your message under 5000 characters.",
      link: "Back to the form",
      linkedIn: false,
    },
  ];

  for (const item of outcomes) {
    const response = await page.goto(`/contact/result/${item.slug}`);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle("Contact | Nik Malhotra");
    await expect(page.locator("main h1")).toHaveText("Contact");
    await expect(page.locator("main h2")).toHaveText(item.heading);
    await expect(page.locator("main p")).toHaveText(item.body);
    if (item.linkedIn) {
      await expect(page.locator("main").getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
        "href", "https://linkedin.com/in/mvlhotra",
      );
    }
    const back = page.locator("main").getByRole("link", { name: item.link });
    await expect(back).toHaveAttribute("href", "/contact");
  }
});

test("unknown contact result paths fall through to the static 404 page @nojs", async ({ page }) => {
  for (const path of ["/contact/result/never-seen-before", "/contact/result/bogus", "/contact/result"]) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(404);
    await expect(page).toHaveTitle("Page not found | Nik Malhotra");
    await expect(page.locator("main h1")).toHaveText("Page not found.");
    await expect(page.locator("main")).toContainText("This address doesn't lead anywhere.");
    await expect(page.locator("main").getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
  }
});
