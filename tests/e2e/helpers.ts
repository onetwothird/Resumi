import AxeBuilder from "@axe-core/playwright";
import { expect, type Page } from "@playwright/test";

/** Fails on WCAG A/AA violations, ignoring the user's own resume sheet. */
export async function expectAccessible(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .exclude('[aria-label^="Resume preview"]')
    .exclude("[aria-hidden]")
    .analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
}

export async function signInAs(page: Page, user: string) {
  await page.context().addCookies([{ name: "e2e_user", value: user, url: "http://localhost:3111" }]);
}

export async function newBlankResume(page: Page) {
  await page.goto("/resume/new");
  await page.getByRole("button", { name: /Start from blank/ }).click();
  await expect(page).toHaveURL(/\/resume\/(?!new)[^/]+$/);
  return page.url().split("/").pop()!;
}
