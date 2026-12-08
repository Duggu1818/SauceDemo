import { test, expect } from '@playwright/test';
import LoginPage from '../pages/LoginPage.js';
import { HomePage } from '../pages/HomePage.js';

test('Verify cart items and add the lowest-priced product', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const homePage = new HomePage(page);

  // 1. Login
  await loginPage.goto();
  await loginPage.login('standard_user', 'secret_sauce');

  // 2. Homepage Title & URL check
  await homePage.verifyHomePageLoaded();
  await expect(page).toHaveURL(/inventory.html/);
  await expect(page.locator('.title')).toHaveText('Products');

  // 3. Product iruka nu check
  const count = await homePage.getProductCount();
  expect(count).toBe(6);

  // 4. Cart Icon iruka nu check
  await expect(homePage.cartIcon).toBeVisible();

  // 5. Filter check
  await expect(homePage.filterDropdown).toBeVisible();
  await expect(homePage.filterDropdown).toHaveValue('az'); // Name A to Z

  // 6. Filter ah maathu - Price low to high
  await homePage.selectFilter('lohi');
  await expect(homePage.filterDropdown).toHaveValue('lohi');

  // Add and verify the Sauce Labs Bolt T-Shirt priced at $15.99.
  await homePage.addProductByPrice('$15.99');
  await expect(homePage.cartBadge).toHaveText('1');
  await homePage.cartIcon.click();

  const cartItems = page.locator('.cart_item');
  await expect(cartItems).toHaveCount(1);
  await expect(cartItems.locator('.inventory_item_name')).toHaveText([
    'Sauce Labs Bolt T-Shirt',
  ]);
  await expect(cartItems.locator('.inventory_item_price')).toHaveText([
    '$15.99',
  ]);

  // Return to products and select the cheapest item from the low-to-high sort.
  await page.getByRole('button', { name: 'Continue Shopping' }).click();
  await homePage.selectFilter('lohi');

  const lowestPricedProduct = page.locator('.inventory_item').first();
  await expect(lowestPricedProduct.locator('.inventory_item_name')).toHaveText(
    'Sauce Labs Onesie',
  );
  await expect(lowestPricedProduct.locator('.inventory_item_price')).toHaveText(
    '$7.99',
  );
  await lowestPricedProduct.getByRole('button', { name: 'Add to cart' }).click();
  await expect(homePage.cartBadge).toHaveText('2');

  // Verify both products and their prices are present in the cart.
  await homePage.cartIcon.click();
  await expect(cartItems).toHaveCount(2);
  await expect(cartItems.locator('.inventory_item_name')).toHaveText([
    'Sauce Labs Bolt T-Shirt',
    'Sauce Labs Onesie',
  ]);
  await expect(cartItems.locator('.inventory_item_price')).toHaveText([
    '$15.99',
    '$7.99',
  ]);
});