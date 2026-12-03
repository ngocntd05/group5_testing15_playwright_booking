import { BasePage } from "../BasePage";


export class RoomListPage extends BasePage {
  // =========================================================
  // KẾT QUẢ TÌM KIẾM
  // =========================================================

  private resultCountLabel = this.page.getByText(/Có\s+\d+\s+chỗ ở tại/);

  // =========================================================
  // ROOM CARD
  // =========================================================

  
  private roomCards = this.page.locator('a[href^="/room-detail/"]');

  /**
   * Tất cả tên phòng.
   */
  private roomNames = this.page.locator("p.truncate.text-xl");

  
  private roomPrices = this.roomCards.locator("span.font-bold");

  /**
   * Tất cả hình ảnh bên trong Room Card.
   */
  private roomCardImages = this.roomCards.locator("img");

  // =========================================================
  // FILTER
  // =========================================================

  

  private filterAccommodationType = this.page.getByRole("button", {
    name: "Loại nơi ở",
  });

  private filterPrice = this.page.getByRole("button", {
    name: "Giá",
  });

  private filterInstantBook = this.page.getByRole("button", {
    name: "Đặt ngay",
  });

  private filterRoomsAndBedrooms = this.page.getByRole("button", {
    name: "Phòng và phòng ngủ",
  });

  private filterMore = this.page.getByRole("button", {
    name: "Bộ lọc khác",
  });

  // =========================================================
  // RESULT COUNT
  // =========================================================

  /**
   * Trả về locator của dòng số lượng phòng.
   */
  getResultCountLabel() {
    return this.resultCountLabel;
  }

  /**
   * Lấy số lượng Room Card đang hiển thị.
   */
 async getRoomCardCount(): Promise<number> {
  await this.roomCards.first().waitFor({
    state: "visible",
    timeout: 10000,
  });

  return await this.roomCards.count();
}

  // =========================================================
  // ROOM INFORMATION
  // =========================================================

  /**
   * Lấy tên của tất cả phòng.
   */
  async getAllRoomNames(): Promise<string[]> {
    await this.roomNames.first().waitFor({
      state: "visible",
      timeout: 10000,
    });

    return await this.roomNames.allTextContents();
  }

  /**
   * Kiểm tra danh sách phòng có bị duplicate tên hay không.
   */
  async hasDuplicateRoomCards(): Promise<boolean> {
    const names = (await this.getAllRoomNames())
      .map((name) => name.trim())
      .filter((name) => name.length > 0);

    return new Set(names).size !== names.length;
  }

 
  getRoomCardByIndex(index: number) {
    return this.roomCards.nth(index);
  }

  // =========================================================
  // PRICE
  // =========================================================

  /**
   * Lấy tất cả giá phòng.
   */
  async getPriceTexts(): Promise<string[]> {
    await this.roomPrices.first().waitFor({
      state: "visible",
      timeout: 10000,
    });

    return await this.roomPrices.allTextContents();
  }

  /**
   * Lấy giá của một phòng.
   */
  async getRoomPrice(index: number): Promise<string> {
    return (
      await this.getRoomCardByIndex(index).locator("span.font-bold").innerText()
    ).trim();
  }

  // =========================================================
  // IMAGE
  // =========================================================

 
  async getBrokenImageCount(): Promise<number> {
    const count = await this.roomCardImages.count();

    let broken = 0;

    for (let i = 0; i < count; i++) {
      const naturalWidth = await this.roomCardImages
        .nth(i)
        .evaluate((img: HTMLImageElement) => img.naturalWidth);

      if (naturalWidth === 0) {
        broken++;
      }
    }

    return broken;
  }

  // =========================================================
  // ROOM CARD
  // =========================================================

 
  async clickRoomCard(index: number = 0) {
    await this.click(this.roomCards.nth(index));
    // Điều hướng SPA (không reload trang) - chờ network rảnh để data phòng kịp bind trước khi đọc UI
    await this.page.waitForLoadState("networkidle").catch(() => {});
  }

 
  async getRoomCardUrl(index: number = 0): Promise<string | null> {
    return await this.roomCards.nth(index).getAttribute("href");
  }

  // =========================================================
  // RELOAD
  // =========================================================

async reloadPage() {
  await this.page.reload({
    waitUntil: "domcontentloaded",
  });
}

  // =========================================================
  // FILTER BUTTONS
  // =========================================================

  
  getFilterButtons() {
    return {
      accommodationType: this.filterAccommodationType,

      price: this.filterPrice,

      instantBook: this.filterInstantBook,

      roomsAndBedrooms: this.filterRoomsAndBedrooms,

      more: this.filterMore,
    };
  }

 
  async clickFilterAccommodationType() {
    await this.filterAccommodationType.click();
  }


  async clickFilterPrice() {
    await this.filterPrice.click();
  }

 
  async clickFilterInstantBook() {
    await this.filterInstantBook.click();
  }

  
  async clickFilterRoomsAndBedrooms() {
    await this.filterRoomsAndBedrooms.click();
  }

  
  async clickFilterMore() {
    await this.filterMore.click();
  }

  // =========================================================
  // FILTER POPUP
  // =========================================================

 
  getFilterAccommodationOptions() {
    return this.page.getByText("Toàn bộ nhà", {
      exact: true,
    });
  }


  getFilterPricePopup() {
    return this.page.locator("[class*='price-range'], [class*='slider']");
  }

 
  getFilterRoomsPopup() {
    return this.page.getByText("Số lượng phòng ngủ", {
      exact: true,
    });
  }

  getFilterMorePopup() {
    return this.page.getByText("Tiện nghi", {
      exact: true,
    });
  }

  // =========================================================
  // ĐIỀU HƯỚNG (Room Information)
  // =========================================================

  private locationLink = (location: string) =>
    this.page.locator(`a[href="/rooms/${location}"]`).first();

  async gotoHome() {
    await this.goto("/");
  }

  async gotoLocation(location: string) {
    await this.goto(`/rooms/${location}`);
  }

  async clickLocationFromHome(location: string) {
    await this.click(this.locationLink(location));
  }

  async getRoomCardTitle(index: number = 0): Promise<string> {
    return this.getText(this.roomCards.nth(index));
  }

  async getRoomCardHref(index: number = 0): Promise<string | null> {
    return this.roomCards.nth(index).getAttribute("href");
  }
}
