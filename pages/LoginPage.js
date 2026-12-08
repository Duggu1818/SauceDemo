// Login page-ku kudukura page object
class LoginPage {
  constructor(page) {
    // Browser page object inga store pannrom
    this.page = page;

    // Login page lokators
    this.usernameInput = page.locator('#user-name');
    this.passwordInput = page.locator('#password');
    this.loginButton = page.locator('#login-button');
    this.errorMessage = page.locator('[data-test="error"]');
  }

  // SauceDemo login page-ku navigate pannum method
  async goto() {
    await this.page.goto('https://www.saucedemo.com');
  }

  // Username, password fill panni login button click pannum method
  async login(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}

export default LoginPage;
