import { expect, test } from "@playwright/test";

test("admin can sign in, cancel a pending request, and sign out", async ({
  page,
}) => {
  await page.goto("/login");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "Use admin account" }).click();
  await expect(page.getByLabel("Email")).toHaveValue(
    "kayode.ops@dispatchdesk.test",
  );
  await page.getByLabel("Email").fill("kayode.ops@dispatchdesk.test");
  await page.getByLabel("Password").fill("Dispatch#Admin26");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL("/");

  await page.getByRole("link", { name: "REQ-1001" }).click();
  await expect(page.getByRole("heading", { name: "REQ-1001" })).toBeVisible();
  await page.getByRole("button", { name: "Cancel REQ-1001" }).click();
  await page.getByRole("button", { name: "Confirm cancellation" }).click();
  await expect(page.getByText("cancelled", { exact: true })).toBeVisible();

  await page
    .getByRole("button", { name: "Account options for Kayode Okafor" })
    .first()
    .click();
  await page.getByRole("button", { name: "Sign out", exact: true }).click();
  await page
    .getByRole("button", { name: "Sign out", exact: true })
    .last()
    .click();
  await expect(page).toHaveURL(/\/login$/);
});

test("dashboard navigation works by keyboard at a 360px viewport", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/login");
  await page.getByLabel("Email").fill("kayode.ops@dispatchdesk.test");
  await page.getByLabel("Password").fill("Dispatch#Admin26");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL("/");

  const liveMapLink = page.getByRole("link", { name: "Live Map" });
  await liveMapLink.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL("/live");
  await expect(page.getByRole("link", { name: "Live Map" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  const selectedProvider = page.getByRole("region", {
    name: "Selected provider",
  });
  await expect(selectedProvider.getByRole("heading")).toBeVisible();
  await expect(page.getByRole("region", { name: "Map legend" })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Recenter on selected provider" }),
  ).toBeVisible();
  await expect(page.getByRole("button", { name: "Zoom in" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Zoom out" })).toBeVisible();
  await page.getByRole("button", { name: "Focus map on Chidi Eze" }).click();
  await expect(
    selectedProvider.getByRole("heading", { name: "Chidi Eze" }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Focus map on Chidi Eze" }),
  ).toHaveAttribute("aria-pressed", "true");
  const documentWidth = await page.evaluate(() =>
    Math.max(document.documentElement.scrollWidth, document.body.scrollWidth),
  );
  expect(documentWidth).toBeLessThanOrEqual(360);
});
