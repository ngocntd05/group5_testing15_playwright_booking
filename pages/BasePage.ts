import { TimeOutConstants } from "./../constants/TimeOutConstants";
import { Locator, Page } from "@playwright/test";

export class BasePage {
  // thuộc tính
  protected page: Page;

  // constructor
  constructor(page: Page) {
    this.page = page;
  }

  // phương thức
  async inputText(
    locator: Locator,
    text: string,
    timeOut: number = TimeOutConstants.TIME_OUT_DEFAULT,
  ) {
    await locator.fill(text, { timeout: timeOut });
  }

  async click(
    locator: Locator,
    timeOut: number = TimeOutConstants.TIME_OUT_DEFAULT,
  ) {
    await locator.click({ timeout: timeOut });
  }

  async getText(
    locator: Locator,
    timeOut: number = TimeOutConstants.TIME_OUT_DEFAULT,
  ): Promise<string> {
    await locator.waitFor({ state: "visible", timeout: timeOut });
    // Element có thể visible trước khi data async (fetch API) kịp bind text vào - poll tới khi có nội dung
    const deadline = Date.now() + timeOut;
    let text = (await locator.textContent())?.trim() ?? "";
    while (text === "" && Date.now() < deadline) {
      await this.page.waitForTimeout(200);
      text = (await locator.textContent())?.trim() ?? "";
    }
    return text;
  }

  async isVisible(
    locator: Locator,
    timeOut: number = TimeOutConstants.TIME_OUT_DEFAULT,
  ): Promise<boolean> {
    try {
      await locator.waitFor({ state: "visible", timeout: timeOut });
      return true;
    } catch {
      return false;
    }
  }

  async goto(path: string) {
    await this.page.goto(path);
    // SPA fetch dữ liệu bất đồng bộ sau khi mount - chờ network rảnh để tránh đọc UI khi data chưa kịp bind
    await this.page
      .waitForLoadState("networkidle", { timeout: TimeOutConstants.TIME_OUT_DEFAULT })
      .catch(() => {});
  }
}
