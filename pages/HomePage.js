export class HomePage {
  constructor(page) {
    this.page = page;
    this.title = page.locator('.title');
    this.productList = page.locator('.inventory_item');
    this.cartIcon = page.locator('.shopping_cart_link');
    this.cartBadge = page.locator('.shopping_cart_badge');
    this.filterDropdown = page.locator('.product_sort_container');
    this.productName = page.locator('.inventory_item_name');
    this.productPrices = page.locator('.inventory_item_price');
  }

  async verifyHomePageLoaded() {
    // Title check - Swag Labs nu iruka nu
    await this.page.waitForURL('**/inventory.html');
    await this.page.locator('text=Swag Labs').first().waitFor();
  }

  async getProductCount() {
    return await this.productList.count();
  }

  async selectFilter(optionValue) {
    // optionValue = 'lohi' for Price low to high
    await this.filterDropdown.selectOption(optionValue);
  }

  async addProductByPrice(price, productName = 'Sauce Labs Bolt T-Shirt') {
    // Add the requested product, avoiding other items that share the same price
    const product = this.page.locator('.inventory_item')
      .filter({ hasText: productName })
      .filter({ hasText: price });
    await product.getByRole('button', { name: 'Add to cart' }).click();
  }

  async getCartCount() {
    return await this.cartBadge.textContent();
  }
}