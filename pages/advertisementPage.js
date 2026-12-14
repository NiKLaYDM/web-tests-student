import { BasePage } from './basePage.js';

export class AdvertisementPage extends BasePage {
  constructor(page) {
    super(page);
    const details = page.locator('[data-marker="ad-detail-page"]');
    this.title = details.locator('[data-marker="ad-title"]');
    this.description = details.locator('[data-marker="ad-description"]');
    this.price = details.locator('[data-marker="ad-price"]');
    this.quantity = details.locator('[data-marker="ad-quantity"]');
    this.photo = details.locator('img[alt$=" - фото 1"]');
  }

  async getPhotoWidth() {
    return this.photo.evaluate(img => img.naturalWidth);
  }
}
