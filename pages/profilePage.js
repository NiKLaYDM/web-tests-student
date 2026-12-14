import { BasePage } from './basePage.js';

export class ProfilePage extends BasePage {
  constructor(page) {
    super(page);
    this.email = page.locator('span:text-is("Email:") + span');
    this.title = page.getByRole('heading', { name: 'Профиль и настройки', exact: true });
    this.myAdsLink = page.locator('[data-marker="my-ads-link"]');
  }

  async openMyAds() {
    await this.myAdsLink.click();
  }
}
