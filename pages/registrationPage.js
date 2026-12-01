import { BasePage } from './basePage.js';

export class RegistrationPage extends BasePage {
  constructor(page) {
    super(page);
    const form = page.locator('[data-marker="register-form"]');
    this.firstName = form.locator('[data-marker="first-name-input"]');
    this.email = form.locator('[data-marker="email-input"]');
    this.password = form.locator('[data-marker="password-input"]');
    this.confirmPassword = form.locator('[data-marker="confirm-password-input"]');
    this.submitButton = form.locator('[data-marker="submit-button"]');
  }

  async register({ firstName, email, password }) {
    await this.firstName.fill(firstName);
    await this.email.fill(email);
    await this.password.fill(password);
    await this.confirmPassword.fill(password);
    await this.submitButton.click();
    await this.page.waitForURL('/');
  }
}
