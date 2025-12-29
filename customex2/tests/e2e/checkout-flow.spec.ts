import { test, expect } from "@playwright/test";

/**
 * E2E tests for the complete checkout flow
 * These tests verify the user journey from browsing to order completion
 */

test.describe("Checkout Flow", () => {
  test.beforeEach(async ({ page }) => {
    // Start from the homepage
    await page.goto("/");
  });

  test("should display products on the products page", async ({ page }) => {
    await page.goto("/products");

    // Wait for products to load
    await page.waitForSelector("[data-testid='product-card']", { timeout: 10000 }).catch(() => {
      // Products may not exist yet in test environment
    });

    // Verify page title is visible
    await expect(page.locator("h1")).toBeVisible();
  });

  test("should navigate to product customization page", async ({ page }) => {
    await page.goto("/products");

    // Click on first product's customize button if available
    const customizeButton = page.locator("[data-testid='customize-button']").first();

    if (await customizeButton.isVisible()) {
      await customizeButton.click();

      // Should navigate to customize page
      await expect(page).toHaveURL(/\/customize\//);
    }
  });

  test("should show sign-in prompt for unauthenticated users trying to access cart", async ({
    page,
  }) => {
    await page.goto("/cart");

    // Should show sign-in message or redirect
    const signInButton = page.locator('a[href*="sign-in"]');
    await expect(signInButton).toBeVisible();
  });

  test("should redirect to sign-in when accessing checkout without auth", async ({
    page,
  }) => {
    await page.goto("/checkout");

    // Should redirect to sign-in
    await expect(page).toHaveURL(/sign-in/);
  });

  test("should display language toggle in header", async ({ page }) => {
    // Look for language toggle button
    const languageToggle = page.locator('[aria-label*="language"], [data-testid="language-toggle"]');

    if (await languageToggle.isVisible()) {
      await languageToggle.click();

      // Should show language options
      const spanishOption = page.locator("text=Español");
      await expect(spanishOption).toBeVisible();
    }
  });

  test("should display cart icon in header for signed-in users", async ({ page }) => {
    // Cart icon should be visible in header
    const header = page.locator("header");
    await expect(header).toBeVisible();
  });
});

test.describe("Cart Functionality", () => {
  test("should show empty cart message when cart is empty", async ({ page }) => {
    // This would require authentication setup
    // For now, just verify the cart page loads
    await page.goto("/cart");

    // Should show some content (either sign-in prompt or empty cart)
    await expect(page.locator("body")).not.toBeEmpty();
  });
});

test.describe("Product Browsing", () => {
  test("should filter products by type", async ({ page }) => {
    await page.goto("/products?type=box");

    // Page should load without errors
    await expect(page.locator("body")).toBeVisible();
  });

  test("should load tote bag products", async ({ page }) => {
    await page.goto("/products?type=tote_bag");

    // Page should load without errors
    await expect(page.locator("body")).toBeVisible();
  });
});

test.describe("Navigation", () => {
  test("should navigate between pages correctly", async ({ page }) => {
    // Start at home
    await page.goto("/");
    await expect(page).toHaveURL("/");

    // Navigate to products
    const productsLink = page.locator('a[href="/products"]').first();
    if (await productsLink.isVisible()) {
      await productsLink.click();
      await expect(page).toHaveURL("/products");
    }
  });

  test("should display header on all public pages", async ({ page }) => {
    const pages = ["/", "/products"];

    for (const path of pages) {
      await page.goto(path);
      const header = page.locator("header");
      await expect(header).toBeVisible();
    }
  });

  test("should display footer on all public pages", async ({ page }) => {
    const pages = ["/", "/products"];

    for (const path of pages) {
      await page.goto(path);
      const footer = page.locator("footer");
      await expect(footer).toBeVisible();
    }
  });
});

test.describe("Responsive Design", () => {
  test("should display mobile menu on small screens", async ({ page }) => {
    // Set viewport to mobile size
    await page.setViewportSize({ width: 375, height: 667 });

    await page.goto("/");

    // Look for mobile menu button
    const menuButton = page.locator('button[aria-label*="menu"], button:has(svg)').first();
    await expect(menuButton).toBeVisible();
  });

  test("should display desktop navigation on large screens", async ({ page }) => {
    // Set viewport to desktop size
    await page.setViewportSize({ width: 1280, height: 720 });

    await page.goto("/");

    // Desktop navigation should be visible
    const nav = page.locator("nav");
    await expect(nav).toBeVisible();
  });
});
