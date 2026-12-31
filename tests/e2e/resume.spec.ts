import { deflateSync } from "node:zlib";
import { expect, test } from "@playwright/test";
import { expectAccessible, newBlankResume, signInAs } from "./helpers";

/** A small solid-colour PNG, built here so no binary fixture is needed. */
function png(size = 900) {
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type), data]);
    let crc = ~0;
    for (const byte of body) {
      crc ^= byte;
      for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
    const out = Buffer.alloc(body.length + 8);
    out.writeUInt32BE(data.length, 0);
    body.copy(out, 4);
    out.writeUInt32BE(~crc >>> 0, body.length + 4);
    return out;
  };
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header.set([8, 2, 0, 0, 0], 8);
  const row = Buffer.alloc(1 + size * 3, 0x66);
  row[0] = 0;
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", header),
    chunk("IDAT", deflateSync(Buffer.concat(Array(size).fill(row)))),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

test("builds a resume step by step and keeps it", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  // react-to-print prints from an iframe; record what it was asked to print.
  await page.addInitScript(() => {
    window.print = () => {
      (window.top as unknown as { printed: string }).printed = document.body.innerText;
    };
  });

  await newBlankResume(page);
  const step = (name: string) => page.getByRole("button", { name: new RegExp(`Next: ${name}`) }).click();
  const preview = page.getByRole("region", { name: /Resume preview/ });
  const form = page.getByRole("main");

  await expectAccessible(page);
  await form.getByLabel("First name").fill("Ana");
  await form.getByLabel("Last name").fill("Cruz <RN>");
  await form.getByLabel("Job title").fill("Nurse & Educator");
  await form.getByLabel("Email").fill("ana@example.test");
  await form.getByLabel("Phone").fill("+63 900 000 0000");
  await expect(preview).toContainText("Cruz <RN>");

  await step("Experience");
  await form.getByRole("button", { name: "Add job" }).click();
  await form.getByLabel("Role").fill("Staff Nurse");
  await form.getByLabel("Company").fill("St. Luke's");
  await form.getByLabel("What you did").fill("did things\nhelped people");
  await form.getByRole("button", { name: "Improve with AI" }).click();
  await expect(form.getByLabel("What you did")).toHaveValue("• Led the morning shift\n• Trained new staff");
  await form.getByRole("button", { name: "Restore my version" }).click();
  await expect(form.getByLabel("What you did")).toHaveValue("did things\nhelped people");
  await expectAccessible(page);

  await step("Education");
  await form.getByRole("button", { name: "Add school or course" }).click();
  await form.getByLabel("School").fill("UP Manila");
  await form.getByLabel("Degree or course").fill("BS Nursing");

  await step("Skills");
  await form.getByLabel("Skills", { exact: true }).fill("Triage, IV therapy, Charting, BLS, Teaching");

  await step("Summary");
  await form.getByLabel("Professional summary").fill("Registered nurse with six years on busy medical wards, known for calm triage.");

  await step("Design");
  await form.getByRole("button", { name: "Teal" }).click();
  await form.locator('input[type="file"]').setInputFiles({ name: "me.png", mimeType: "image/png", buffer: png() });
  await expect(form.getByRole("img", { name: "Your photo" })).toBeVisible();
  await expectAccessible(page);

  await step("Download");
  await expect(form.getByRole("heading", { name: "Everything on the list is done" })).toBeVisible();
  await form.getByRole("button", { name: "Review my resume" }).click();
  await expect(form.getByText("82 out of 100")).toBeVisible();
  await expectAccessible(page);

  await form.getByRole("button", { name: "Download PDF" }).click();
  await expect.poll(() => page.evaluate(() => (window as unknown as { printed?: string }).printed ?? "")).toContain("Staff Nurse");

  await expect(page.getByRole("status").first()).toHaveText("Saved");
  await page.reload();
  await expect(form.getByLabel("Last name")).toHaveValue("Cruz <RN>");
  await form.page().getByRole("button", { name: /6\s*Design/ }).click();
  await expect(form.getByRole("img", { name: "Your photo" })).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test("saves an edit made just before leaving, then lists, duplicates and deletes", async ({ page }) => {
  await signInAs(page, "user_list");
  await newBlankResume(page);
  await page.getByRole("main").getByLabel("Job title").fill("Welder");
  await page.getByRole("button", { name: "My resumes" }).click();
  await expect(page).toHaveURL(/dashboard$/);
  await expect(page.getByRole("link", { name: /^Welder/ })).toBeVisible();
  await expectAccessible(page);

  await page.getByRole("button", { name: "Duplicate Welder", exact: true }).click();
  await expect(page.getByRole("link", { name: /Welder \(Copy\)/ })).toBeVisible();

  for (const name of ["Welder (Copy)", "Welder"]) {
    await page.getByRole("button", { name: `Delete ${name}`, exact: true }).click();
    await page.getByRole("button", { name: "Delete resume" }).click();
    await expect(page.getByRole("button", { name: `Delete ${name}`, exact: true })).toHaveCount(0);
  }
  await expect(page.getByRole("heading", { name: "No resumes yet" })).toBeVisible();
});

test("shows a save failure and recovers", async ({ page }) => {
  await newBlankResume(page);
  await page.route("**/api/resume/**", (route) => route.abort());
  await page.getByRole("main").getByLabel("First name").fill("Offline");
  await expect(page.getByRole("alert").filter({ hasText: "Your changes are still here" })).toBeVisible();
  await page.getByRole("button", { name: "My resumes" }).click();
  await expect(page.getByRole("dialog")).toContainText("Leave without saving?");
  await page.getByRole("button", { name: "Stay here" }).click();
  await page.unroute("**/api/resume/**");
  await page.getByRole("button", { name: "Save again" }).click();
  await expect(page.getByRole("status").first()).toHaveText("Saved");
});

test("imports a PDF", async ({ page }) => {
  await page.goto("/resume/new");
  await expectAccessible(page);
  const pdf = `%PDF-1.4
1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj
2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj
3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 300 300]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>endobj
4 0 obj<</Length 44>>stream
BT /F1 12 Tf 20 200 Td (Old resume text) Tj ET
endstream
endobj
5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj
trailer<</Root 1 0 R>>
%%EOF`;
  await page.locator('input[type="file"]').setInputFiles({ name: "old.pdf", mimeType: "application/pdf", buffer: Buffer.from(pdf) });
  await expect(page).toHaveURL(/\/resume\/(?!new)[^/]+$/);
  const form = page.getByRole("main");
  await expect(form.getByLabel("First name")).toHaveValue("Imported");
  await page.getByRole("button", { name: /2\s*Experience/ }).click();
  await expect(form.getByLabel("Company")).toHaveValue("Volt & Co");
  await expect(form.getByLabel("What you did")).toHaveValue("Wired <new> sites");
});

test("keeps one person's resume from another", async ({ page }) => {
  const id = await newBlankResume(page);
  await signInAs(page, "user_stranger");
  expect((await page.goto(`/resume/${id}`))?.status()).toBe(404);
  expect((await page.request.get(`/api/resume/${id}`)).status()).toBe(404);
  expect((await page.request.delete(`/api/resume/${id}`)).status()).toBe(404);
  await signInAs(page, "none");
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/sign-in/);
  expect((await page.request.get(`/api/resume/${id}`)).status()).toBe(401);
});

test("public pages work and old links redirect", async ({ page }) => {
  await signInAs(page, "none");
  for (const path of ["/", "/setup"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expectAccessible(page);
  }
  await signInAs(page, "user_e2e");
  for (const path of ["/jobs", "/jobs/abc", "/employer/dashboard", "/pricing"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/dashboard$/);
  }
});

test("works on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 740 });
  await newBlankResume(page);
  const noSideways = () => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(await noSideways()).toBe(true);
  await page.getByRole("main").getByLabel("First name").fill("Mobile");
  await page.getByRole("button", { name: "Preview resume" }).click();
  await expect(page.getByRole("region", { name: /Resume preview/ })).toContainText("Mobile");
  expect(await noSideways()).toBe(true);
  await page.getByRole("button", { name: "Back to editing" }).click();
  await expectAccessible(page);
  for (const path of ["/dashboard", "/resume/new", "/setup"]) {
    await page.goto(path);
    expect(await noSideways()).toBe(true);
  }
});
