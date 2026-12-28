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
