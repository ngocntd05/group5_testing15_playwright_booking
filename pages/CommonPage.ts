import { BasePage } from "./BasePage.ts";
import { Page } from "@playwright/test";

export class CommonPage extends BasePage {

  constructor(page: Page) {
    super(page);
  }

  parseDate = (dateStr: string): Date => {
    const [day, month, year] = dateStr.split('-');
    return new Date(`${year}-${month}-${day}`);
  };
}
