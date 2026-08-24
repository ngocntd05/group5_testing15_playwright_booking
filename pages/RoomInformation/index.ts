import { Locator, Page } from "@playwright/test";
import { CommonPage } from "../CommonPage.ts";

export class RoomInformationPage extends CommonPage {
  private pricePerNightText: Locator;
  private dateCheckInText: Locator;
  private dateCheckOutText: Locator;
  private priceAllNightsText: Locator;
  private cleaningFeeText: Locator;
  private totalText: Locator
  
  constructor(page: Page) {
    super(page);

    // this.pricePerNightText = page.locator('div', { hasText: '/ night' }).locator('span.font-bold');
    this.pricePerNightText = page.locator('span.font-bold').filter({ hasText: /^\$\d+$/ });
    this.dateCheckInText = page.locator('div.font-bold', { hasText: 'Nhận phòng' }).locator('xpath=following-sibling::div[1]');
    this.dateCheckOutText = page.locator('div.font-bold', { hasText: 'Trả phòng' }).locator('xpath=following-sibling::div[1]');
    this.priceAllNightsText = page.locator('.font-bold').filter({ hasText: /^\$\s\d+$/ }).first();
    this.cleaningFeeText = page.locator('.font-bold').filter({ hasText: /^\$\s\d+$/ }).nth(1);
    this.totalText = page.getByText('Total before taxes').locator('xpath=following-sibling::p');
  }

  async getCheckInDate(): Promise<Date> {
    return await this.parseDate(await this.dateCheckInText.textContent() || '');
  }

  async getCheckOutDate(): Promise<Date> {
    return await this.parseDate(await this.dateCheckOutText.textContent() || '');
  }

  async parsePriceToNumber(priceLocator: Locator, prefix: string = '$ '): Promise<number> {
    // Implementation for getting the base price
    const priceText = await priceLocator.textContent();
    return parseFloat(priceText?.replace(prefix, '') || '0');
  }

  async getPricePerNight(): Promise<number> {
    return await this.parsePriceToNumber(this.pricePerNightText, '$');
  }

  async getPriceAllNights(): Promise<number> {
    return await this.parsePriceToNumber(this.priceAllNightsText);
  }

  async getCleaningFee(): Promise<number> {
    return await this.parsePriceToNumber(this.cleaningFeeText, '$ ');
  }

  async getTotal(): Promise<number> {
    return await this.parsePriceToNumber(this.totalText, '');
  }

  async getNumberOfNights(): Promise<number> {
    const checkInDate = await this.getCheckInDate();
    const checkOutDate = await this.getCheckOutDate();
    const durationInMilliseconds = checkOutDate.getTime() - checkInDate.getTime();
    return durationInMilliseconds / (1000 * 3600 * 24);
  }
}
