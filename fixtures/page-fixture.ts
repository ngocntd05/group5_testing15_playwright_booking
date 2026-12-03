import { test as base } from "@playwright/test";
import { BasePage } from "../pages/BasePage";
import { SearchPage } from "../pages/SearchAndExplore/SearchPage";
import { RoomListPage } from "../pages/SearchAndExplore/RoomListPage";
import { LoginPage } from "../pages/Authentication/LoginPage";
import { RegisterPage } from "../pages/Authentication/RegisterPage";
import { RoomDetailPage } from "../pages/RoomInformation/RoomDetailPage";

type PageFixtures = {
  basePage: BasePage;
  searchPage: SearchPage;
  roomListPage: RoomListPage;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  roomDetailPage: RoomDetailPage;
};

export const test = base.extend<PageFixtures>({
  basePage: async ({ page }, use) => {
    await use(new BasePage(page));
  },

  searchPage: async ({ page }, use) => {
    await use(new SearchPage(page));
  },

  roomListPage: async ({ page }, use) => {
    await use(new RoomListPage(page));
  },

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
  },

  roomDetailPage: async ({ page }, use) => {
    await use(new RoomDetailPage(page));
  },
});

export { expect } from "@playwright/test";
