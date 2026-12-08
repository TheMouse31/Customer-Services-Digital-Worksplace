import { test, expect, type Page } from "@playwright/test";

const viewports = [
  { id: "iphone", width: 390, height: 844 },
  { id: "android", width: 360, height: 740 },
  { id: "ipad-portrait", width: 820, height: 1180 },
  { id: "ipad-landscape", width: 1180, height: 820 },
] as const;

async function noHorizontalOverflow(page: Page) {
  const result = await page.evaluate(() => {
    const doc = document.documentElement;
    const body = document.body;
    const scrollW = Math.max(doc.scrollWidth, body.scrollWidth);
    const clientW = doc.clientWidth;
    return { scrollW, clientW, ok: scrollW <= clientW + 1 };
  });
  expect(result.ok, `overflow ${result.scrollW}>${result.clientW}`).toBe(true);
}

async function minTouchHeight(page: Page, selector: string, min = 44) {
  const box = await page.locator(selector).first().boundingBox();
  expect(box, selector).toBeTruthy();
  expect(Math.round(box!.height), `${selector} height`).toBeGreaterThanOrEqual(
    min,
  );
}

for (const vp of viewports) {
  test.describe(`responsive ${vp.id}`, () => {
    test.use({
      viewport: { width: vp.width, height: vp.height },
      isMobile: true,
      hasTouch: true,
    });

    test("login → home → filtre → thème sans overflow", async ({ page }) => {
      await page.goto("/login");
      await page.evaluate(() => {
        localStorage.removeItem("awp-theme");
        document.documentElement.setAttribute("data-theme", "dark");
      });
      await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
      await noHorizontalOverflow(page);

      const inputFont = await page
        .getByTestId("login-username")
        .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      expect(inputFont).toBeGreaterThanOrEqual(16);

      await minTouchHeight(page, '[data-testid="theme-toggle"]');
      await minTouchHeight(page, '[data-testid="login-submit"]');
      await minTouchHeight(page, '[data-testid="login-username"]');

      await page.getByTestId("login-username").fill("demo");
      await page.getByTestId("login-password").fill("demo");
      await page.getByTestId("login-submit").tap();
      await expect(page).toHaveURL("/");
      await expect(page.getByTestId("result-count")).toBeVisible();
      await page.waitForSelector(".app-card");
      await noHorizontalOverflow(page);

      await expect(page.locator(".glow-cursor")).toHaveCount(0);
      await expect(page.locator("body")).not.toHaveClass(/has-glow-cursor/);

      await minTouchHeight(page, ".app-rail__nav");
      await minTouchHeight(page, '[data-testid="search-input"]');
      await minTouchHeight(page, ".topnav__logout");

      await page.getByTestId("subdepartment-filter").selectOption("SIM");
      await expect(page).toHaveURL(/subDepartment=SIM/);
      await expect(page.locator(".app-card").first()).toBeVisible();
      await noHorizontalOverflow(page);

      const rail = page.locator(".app-rail__scroller").first();
      const scrollable = await rail.evaluate(
        (el) => el.scrollWidth > el.clientWidth + 4,
      );
      if (scrollable) {
        await rail.evaluate((el) => {
          el.scrollLeft = Math.min(220, el.scrollWidth - el.clientWidth);
        });
        await expect
          .poll(async () => rail.evaluate((el) => el.scrollLeft))
          .toBeGreaterThan(0);
      }

      await page.getByTestId("theme-toggle").tap();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
      await expect
        .poll(async () => page.evaluate(() => localStorage.getItem("awp-theme")))
        .toBe("light");
      await page.reload();
      await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
      await noHorizontalOverflow(page);
    });
  });
}
