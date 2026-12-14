import { BasePage } from './basePage.js';
import { AdvertisementCard } from './components/advertisementCard.js';

export class MainPage extends BasePage {
  constructor(page) {
    super(page);
    this.loginButton = page.locator('[data-marker="login-button-desktop"]');
    this.userMenu = page.locator('[data-marker="user-menu-button"]');
    this.profileLink = page.locator('[data-marker="profile-link"]');
    this.createButton = page.locator('[data-marker="create-ad-button-desktop"]');
    this.favoritesLink = page.locator('[data-marker="favorites-link-guest"]');
    this.cards = AdvertisementCard.all(page);
    this.emptyMessage = page.locator(`main h3:not(${AdvertisementCard.titleSelector})`);
    this.searchInput = page.locator('[data-marker="search-input"]');
  }

  async openLogin() {
    await this.loginButton.click();
  }

  async openProfile() {
    await this.userMenu.click();
    await this.profileLink.click();
  }

  async openCreateForm() {
    await this.createButton.click();
  }

  async openFavorites() {
    await this.favoritesLink.click();
  }

  async search(title) {
    const [results] = await Promise.all([
      this.page.waitForResponse(response => {
        if (response.request().method() !== 'GET') return false;
        const url = new URL(response.url());
        return url.pathname === '/api/v1/advertisements' && url.searchParams.get('search') === title;
      }),
      this.searchInput.fill(title),
    ]);
    if (!results.ok()) {
      throw new Error(`Поиск «${title}» завершился с HTTP ${results.status()}`);
    }
    await results.finished();
  }

  card(id) {
    return new AdvertisementCard(this.page, id);
  }
}
