import { BasePage } from './basePage.js';
import { AdvertisementCard } from './components/advertisementCard.js';

export class FavoritesPage extends BasePage {
  constructor(page) {
    super(page);
    this.title = page.locator('[data-marker="favorites-title"]');
    this.searchInput = page.locator('[data-marker="favorites-search"]');
    this.emptyMessage = page.locator(`main h3:not(${AdvertisementCard.titleSelector})`);
    this.cards = AdvertisementCard.all(page);
    this.guestNotice = page.locator('[data-marker="guest-favorites-notice"]');
  }

  card(id) {
    return new AdvertisementCard(this.page, id);
  }

  cardIds() {
    return AdvertisementCard.ids(this.cards);
  }

  async reload() {
    await this.page.reload();
  }

  async search(text) {
    await this.searchInput.fill(text);
  }

  async clearSearch() {
    await this.searchInput.clear();
  }
}
