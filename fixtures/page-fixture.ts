import { test as base } from "@playwright/test";
import { BasePage } from "../pages/BasePage";
import { SearchPage } from "../pages/SearchAndExplore/SearchPage";
import { RoomListPage } from "../pages/SearchAndExplore/RoomListPage";
import { RoomInformationPage } from "../pages/RoomInformation/index.ts";

type PageFixtures = {
  basePage: BasePage;
  searchPage: SearchPage;
  roomListPage: RoomListPage;
  roomInformationPage: RoomInformationPage;
};

export const test = base.extend<PageFixtures>({
  basePage: async ({ page }, use) => {
    const basePage = new BasePage(page);

    await use(basePage);
  },

  searchPage: async ({ page }, use) => {
    const searchPage = new SearchPage(page);

    await use(searchPage);
  },

  roomListPage: async ({ page }, use) => {
    const roomListPage = new RoomListPage(page);

    await use(roomListPage);
  },
  
  roomInformationPage: async ({ page }, use) => {
    const roomInformationPage = new RoomInformationPage(page);

    await use(roomInformationPage);
  }
});

// ============================================================
// TỰ ĐỘNG CHỤP SCREENSHOT KHI TEST THỰC SỰ FAIL
// Bao gồm cả test.fail()
// ============================================================

test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status === "failed") {
    const screenshot = await page.screenshot({
      path: testInfo.outputPath("failure-screenshot.png"),
      fullPage: true,
    });

    await testInfo.attach("failure-screenshot", {
      body: screenshot,
      contentType: "image/png",
    });
  }
});

export { expect } from "@playwright/test";