import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import LoginPage from '../pages/LoginPage.js';
import { HomePage } from '../pages/HomePage.js';
import { CartPage } from '../pages/CartPage.js';
import { CheckoutPage } from '../pages/CheckoutPage.js';

async function openCheckout(page) {
  const loginPage = new LoginPage(page);
  const homePage = new HomePage(page);
  const cartPage = new CartPage(page);

  await loginPage.goto();
  await loginPage.login('standard_user', 'secret_sauce');
  await homePage.verifyHomePageLoaded();
  await homePage.selectFilter('hilo');

  const highestPricedProduct = homePage.productList.first();
  await expect(highestPricedProduct.locator('.inventory_item_name')).toHaveText(
    'Sauce Labs Fleece Jacket',
  );
  await expect(highestPricedProduct.locator('.inventory_item_price')).toHaveText(
    '$49.99',
  );
  await highestPricedProduct
    .getByRole('button', { name: 'Add to cart' })
    .click();

  await cartPage.goto();
  await expect(cartPage.itemNames).toHaveText(['Sauce Labs Fleece Jacket']);
  await expect(cartPage.itemPrices).toHaveText(['$49.99']);
  await cartPage.checkoutButton.click();

  return new CheckoutPage(page);
}

test.describe('Checkout information validation', () => {
  const requiredFields = [
    {
      name: 'first name',
      firstName: '',
      lastName: 'Tester',
      postalCode: '600001',
      error: 'Error: First Name is required',
    },
    {
      name: 'last name',
      firstName: 'Test',
      lastName: '',
      postalCode: '600001',
      error: 'Error: Last Name is required',
    },
    {
      name: 'postal code',
      firstName: 'Test',
      lastName: 'Tester',
      postalCode: '',
      error: 'Error: Postal Code is required',
    },
  ];

  for (const field of requiredFields) {
    test(`requires the ${field.name}`, async ({ page }) => {
      const checkoutPage = await openCheckout(page);
      await checkoutPage.fillInformation(
        field.firstName,
        field.lastName,
        field.postalCode,
      );
      await checkoutPage.continueButton.click();

      await expect(checkoutPage.errorMessage).toHaveText(field.error);
    });
  }
});

test('checks out the highest-priced item and downloads the order PDF', async ({
  page,
}, testInfo) => {
  test.setTimeout(60_000);

  const checkoutPage = await openCheckout(page);
  const firstName = 'Test';
  const lastName = 'Customer';
  const postalCode = '600001';

  await checkoutPage.fillInformation(firstName, lastName, postalCode);
  await checkoutPage.continueButton.click();

  await expect(page).toHaveURL(/checkout-step-two\.html/);
  await expect(checkoutPage.title).toHaveText('Checkout: Overview');
  await expect(page.locator('.cart_item')).toHaveCount(1);
  await expect(page.locator('.cart_item .inventory_item_name')).toHaveText([
    'Sauce Labs Fleece Jacket',
  ]);
  await expect(page.locator('.cart_item .inventory_item_price')).toHaveText([
    '$49.99',
  ]);
  await expect(page.locator('.summary_subtotal_label')).toHaveText(
    'Item total: $49.99',
  );
  await expect(page.locator('.summary_tax_label')).toHaveText('Tax: $4.00');
  await expect(page.locator('.summary_total_label')).toHaveText(
    'Total: $53.99',
  );

  await checkoutPage.finishButton.click();
  await expect(checkoutPage.title).toHaveText('Checkout: Complete!');
  await expect(page.locator('.complete-header')).toHaveText(
    'Thank you for your order!',
  );
  await expect(page.locator('.complete-text')).toContainText(
    'Your order has been dispatched',
  );

  const pdfPath = testInfo.outputPath('order-confirmation.pdf');
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Generate PDF order' }).click();
  const download = await downloadPromise;
  await download.saveAs(pdfPath);

  const pdf = await readFile(pdfPath);
  expect(pdf.subarray(0, 5).toString()).toBe('%PDF-');
  expect(pdf.length).toBeGreaterThan(0);
});
