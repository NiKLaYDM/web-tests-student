import { BasePage } from './basePage.js';
import { AdvertisementCard } from './components/advertisementCard.js';

export class MyAdvertisementsPage extends BasePage {
  constructor(page) {
    super(page);
    this.title = page.locator('[data-marker="my-ads-title"]');
    this.cards = page.locator('[data-marker="my-ad-card"]');
  }

  adTitle(id) {
    return this.cards.locator(AdvertisementCard.linkSelector(id)).locator('[data-marker="my-ad-card-title"]');
  }
}
