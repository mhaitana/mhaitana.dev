import { expect, test } from "@playwright/test";

test.describe("Contact email actions", () => {
  test("copies successfully, announces the result and retains focus on repeated use", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: async (value: string) => { document.documentElement.dataset.copiedEmail = value; } },
      });
    });
    await page.goto("/contact");
    await expect(page.getByRole("link", { name: "Send an email", exact: true })).toHaveAttribute("href", "mailto:mhaitana@gmail.com");
    const button = page.getByRole("button", { name: "Copy email", exact: true });
    await button.focus();
    await button.press("Enter");
    await expect(page.getByRole("status")).toHaveText("Email copied to clipboard.");
    await expect(page.locator("html")).toHaveAttribute("data-copied-email", "mhaitana@gmail.com");
    const copiedButton = page.getByRole("button", { name: "Copied", exact: true });
    await expect(copiedButton).toBeFocused();
    await copiedButton.click();
    await expect(page.getByRole("status")).toHaveText("Email copied to clipboard.");
    await expect(page.getByRole("status")).toHaveCount(1);
    await expect(copiedButton).toBeFocused();
  });

  test("uses a fallback if clipboard permission is denied and restores the initiating focus", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: async () => { throw new Error("Permission denied"); } },
      });
      document.execCommand = () => true;
    });
    await page.goto("/contact");
    await page.getByRole("button", { name: "Copy email", exact: true }).click();
    await expect(page.getByRole("status")).toHaveText("Email copied to clipboard.");
    await expect(page.getByRole("button", { name: "Copied", exact: true })).toBeFocused();
    await expect(page.locator("textarea")).toHaveCount(0);
  });

  test("offers a selectable address when both clipboard paths fail", async ({ page }) => {
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "clipboard", {
        configurable: true,
        value: { writeText: async () => { throw new Error("Permission denied"); } },
      });
      document.execCommand = () => false;
    });
    await page.goto("/contact");
    const copyButton = page.getByRole("button", { name: "Copy email", exact: true });
    await copyButton.click();
    await expect(page.getByRole("status")).toHaveText("Copy failed. Select the email below and copy it manually.");
    await expect(copyButton).toBeFocused();
    const manualAddress = page.getByRole("textbox", { name: "Email address to copy" });
    await expect(manualAddress).toHaveValue("mhaitana@gmail.com");
    await page.keyboard.press("Tab");
    await expect(manualAddress).toBeFocused();
    expect(await manualAddress.evaluate((field: HTMLInputElement) => [field.selectionStart, field.selectionEnd])).toEqual([0, "mhaitana@gmail.com".length]);
    await expect(page.locator("textarea")).toHaveCount(0);
  });
});

test.describe("Contact without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("leaves the email link usable and does not offer a dead copy button", async ({ page }) => {
    await page.goto("/contact");
    await expect(page.getByRole("link", { name: "Send an email", exact: true })).toHaveAttribute("href", "mailto:mhaitana@gmail.com");
    await expect(page.getByRole("button", { name: "Copy email", exact: true })).toBeDisabled();
  });
});
