const advertisementPath = '/advertisements/';

export class AdvertisementCard {
  static titleSelector = '[data-marker="ad-card-title"]';

  static all(page) {
    return page.locator('[data-marker="advertisement-card"]');
  }

  static linkSelector(id) {
    return `a[href="${advertisementPath}${id}"]`;
  }

  static ids(cards) {
    return cards.evaluateAll((nodes, path) => nodes.map(card => {
      const link = card.querySelector(`a[href^="${path}"]`);
      return link?.getAttribute('href').slice(path.length) ?? null;
    }), advertisementPath);
  }

  constructor(page, id) {
    const selector = AdvertisementCard.linkSelector(id);
    const root = AdvertisementCard.all(page).filter({ has: page.locator(selector) });
    this.link = root.locator(selector);
    this.title = root.locator(AdvertisementCard.titleSelector);
    this.heart = root.locator('[data-marker="favorite-button"]');
  }

  async open() {
    await this.link.click();
  }

  async toggleFavorite() {
    await this.heart.click();
  }
}
