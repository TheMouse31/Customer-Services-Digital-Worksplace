import { test, expect } from "@playwright/test";

test.describe("parcours login et filtres (démo)", () => {
  test("thème sombre par défaut, connexion, filtre et bascule thème", async ({
    page,
  }) => {
    await page.goto("/login");
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(page.getByRole("heading", { name: "Workplace" })).toBeVisible();

    await page.getByTestId("login-username").fill("demo");
    await page.getByTestId("login-password").fill("demo");
    await page.getByTestId("login-submit").click();

    await expect(page).toHaveURL("/");
    await expect(page.getByTestId("result-count")).toBeVisible();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");

    await page.getByTestId("subdepartment-filter").selectOption("SIM");
    await expect(page).toHaveURL(/subDepartment=SIM/);
    await expect(page.getByTestId("result-count")).toContainText("application");

    const search = page.getByTestId("search-input");
    await search.click();
    await search.fill("");
    await search.pressSequentially("Fleet", { delay: 20 });
    await expect(page).toHaveURL(/q=Fleet/);
    await expect(
      page.getByRole("heading", { name: "Fleet Pulse" }).first(),
    ).toBeVisible();

    await page.getByTestId("theme-toggle").click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  });
});
