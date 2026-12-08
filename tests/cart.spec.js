import { test, expect } from '@playwright/test';
import LoginPage from '../pages/LoginPage.js';
import { HomePage } from '../pages/HomePage.js';
import { CartPage } from '../pages/CartPage.js';

test.describe('Cart behavior', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await page.waitForURL('**/inventory.html');
  });

  test('shows an empty cart before products are added', async ({ page }) => {
    const homePage = new HomePage(page);
    const cartPage = new CartPage(page);

    await expect(homePage.cartBadge).toHaveCount(0);
    await cartPage.goto();

    await expect(cartPage.title).toHaveText('Your Cart');
    await expect(cartPage.items).toHaveCount(0);
    await expect(cartPage.checkoutButton).toBeVisible();
  });

  test('removes a product and clears the cart badge', async ({ page }) => {
    const homePage = new HomePage(page);
    const cartPage = new CartPage(page);

    await homePage.addProductByPrice('$15.99');
    await expect(homePage.cartBadge).toHaveText('1');
    await cartPage.goto();
    await expect(cartPage.items).toHaveCount(1);

    await cartPage.items.getByRole('button', { name: 'Remove' }).click();

    await expect(cartPage.items).toHaveCount(0);
    await expect(homePage.cartBadge).toHaveCount(0);
  });
});
