import { BasePage } from './basePage.js';

export class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.title = page.locator('[data-marker="login-header"] h1');
  }
}
