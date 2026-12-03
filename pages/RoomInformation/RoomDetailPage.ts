import { BasePage } from "../BasePage";
import { TimeOutConstants } from "../../constants/TimeOutConstants";

export class RoomDetailPage extends BasePage {
  // ----- Basic info (RD-41, 02, 03, 07-11) -----
  private title = this.page.locator("h2").first();
  private locationLink = this.page.locator('a[href^="/rooms/"]').first();
  private guestInfo = this.page.getByText(/Khách.*Phòng tắm/);
  // "$28/ night" render dạng <div><span class="font-bold">$28</span>/ night</div> -
  // neo vào span giá (text khớp chính xác "$NN") rồi lấy div cha để đọc trọn cụm, tránh khớp mơ hồ nhiều node lồng nhau
  private pricePerNight = this.page
    .locator("span.font-bold")
    .filter({ hasText: /^\$\d+$/ })
    .locator("xpath=..");

  async goto(roomId: string | number) {
    await super.goto(`/room-detail/${roomId}`);
  }

  async getTitle() {
    return this.getText(this.title);
  }

  async clickLocation() {
    await this.click(this.locationLink);
  }

  async getLocationText() {
    return this.getText(this.locationLink);
  }

  async getGuestInfo() {
    return this.getText(this.guestInfo);
  }

  async getPricePerNight() {
    return this.getText(this.pricePerNight);
  }

  // ----- Host (RD-05, 05, 06) -----
  private superhostBadge = this.page
    .getByText("Chủ nhà siêu cấp", { exact: true })
    .first();
  // "Chủ nhà" cũng xuất hiện ở badge Superhost gần đầu trang - phải neo đúng vào heading dạng
  // "Toàn bộ căn hộ. Chủ nhà {tên}" (thẻ <h3>), không dùng match text chung chung dễ trúng nhầm badge
  private hostHeading = this.page
    .locator("h3")
    .filter({ hasText: "Chủ nhà" })
    .first();
  private hostBioMentioningHost = this.page
    .getByText(/là Chủ nhà siêu cấp/)
    .first();

  async isSuperhostBadgeVisible() {
    return this.isVisible(this.superhostBadge);
  }

  async getHostHeadingText() {
    return this.getText(this.hostHeading);
  }

  async getHostBioText() {
    return this.getText(this.hostBioMentioningHost);
  }

  // ----- Image gallery / lightbox (RD-44-17) -----
  private galleryImages = this.page.locator(".ant-image-img");
  // antd giữ lại root ẩn trong DOM sau lần mở đầu tiên -> luôn lấy phần tử cuối cùng (lần mở mới nhất) để tránh strict-mode violation
  private lightboxRoot = this.page.locator(".ant-image-preview-root").last();
  private lightboxCloseButton = this.page
    .locator(".ant-image-preview-close")
    .last();
  private lightboxOperations = this.page.locator(
    ".ant-image-preview-operations-operation",
  );

  async getGalleryImageCount() {
    return this.galleryImages.count();
  }

  async openImageAt(index: number = 0) {
    // antd Image phủ 1 lớp mask (icon mắt khi hover) đè lên <img> để bắt sự kiện click mở preview
    const container = this.galleryImages.nth(index).locator("xpath=..");
    await this.click(container.locator(".ant-image-mask"));
  }

  async isLightboxOpen() {
    // Root wrapper của antd Image preview không có kích thước (nội dung thật nằm trong portal con)
    // nên Playwright coi là "not visible" dù đang mở - dùng nút Close (luôn có kích thước thật) để xác định trạng thái mở/đóng
    return this.isVisible(this.lightboxCloseButton);
  }

  async closeLightbox() {
    // Click trực tiếp vào nút Close của antd Image preview không ổn định (bị hiểu nhầm thành thao tác kéo/drag ảnh) -> dùng phím Escape
    await this.page.keyboard.press("Escape");
    await this.lightboxCloseButton.waitFor({ state: "hidden" }).catch(() => {});
  }

  async getLightboxOperationCount() {
    return this.lightboxOperations.count();
  }

  // ----- Description / cleaning / translate (RD-47-22) -----
  // "Hiển thị thêm" là <span class="... cursor-pointer"> chứ không phải <button> - dùng xpath normalize-space() trên span
  private descriptionShowMoreButton = this.page
    .locator("xpath=//span[normalize-space(.)='Hiển thị thêm']")
    .first();
  private cleaningShowMoreButton = this.page.locator(
    "xpath=//*[contains(text(),'Vệ sinh tăng cường')]/following::span[normalize-space(.)='Hiển thị thêm'][1]",
  );
  private translateButton = this.page.getByRole("button", {
    name: "Dịch sang tiếng Anh",
  });
  private selfCheckInBlock = this.page.getByText("Tự nhận phòng").first();
  private freeCancellationBlock = this.page
    .getByText("Miễn phí hủy trong 48 giờ")
    .first();

  async clickDescriptionShowMore() {
    await this.click(this.descriptionShowMoreButton);
  }

  async clickCleaningShowMore() {
    await this.click(this.cleaningShowMoreButton);
  }

  async clickTranslate() {
    await this.click(this.translateButton);
  }

  async isSelfCheckInVisible() {
    return this.isVisible(this.selfCheckInBlock);
  }

  async isFreeCancellationVisible() {
    return this.isVisible(this.freeCancellationBlock);
  }

  // ----- Amenities (RD-48-25) -----
  private amenitiesHeading = this.page.getByText("Các tiện ích đi kèm", {
    exact: true,
  });
  private amenityItems = this.page.locator(
    "xpath=//*[contains(text(),'Các tiện ích đi kèm')]/following::div[contains(@class,'space-x-3')]",
  );
  private amenitiesToggleButton = this.page.getByRole("button", {
    name: /tiện nghi/,
  });

  async isAmenitiesSectionVisible() {
    return this.isVisible(this.amenitiesHeading);
  }

  async getAmenityCount() {
    // .count() không tự chờ như các thao tác khác - đợi item đầu tiên xuất hiện để tránh đọc trước khi data async kịp bind
    await this.amenityItems
      .first()
      .waitFor({ state: "visible", timeout: TimeOutConstants.TIME_OUT_DEFAULT })
      .catch(() => {});
    return this.amenityItems.count();
  }

  async getAmenityNames() {
    return this.amenityItems.allTextContents();
  }

  async clickAmenitiesToggle() {
    await this.click(this.amenitiesToggleButton);
  }

  async getAmenitiesToggleLabel() {
    return this.getText(this.amenitiesToggleButton);
  }

  // ----- Booking widget (RD-23-33) -----
  private checkInDateText = this.page
    .getByText(/^\d{2}-\d{2}-\d{4}$/)
    .nth(0);
  private checkOutDateText = this.page
    .getByText(/^\d{2}-\d{2}-\d{4}$/)
    .nth(1);
  private checkInField = this.page
    .getByText("Nhận phòng", { exact: true })
    .locator("xpath=ancestor::div[contains(@class,'cursor-pointer')][1]");
  private checkOutField = this.page
    .getByText("Trả phòng", { exact: true })
    .locator("xpath=ancestor::div[contains(@class,'cursor-pointer')][1]");
  private guestDecreaseButton = this.page.getByRole("button", { name: "–" });
  private guestIncreaseButton = this.page.getByRole("button", { name: "+" });
  private guestCountText = this.page.getByText(/^\d+ khách$/).first();
  private bookButton = this.page.getByRole("button", { name: "Đặt phòng" });
  private nightsBreakdownRow = this.page.getByText(/X \d+ nights/);
  private cleaningFeeRow = this.page
    .locator("p")
    .filter({ hasText: "Cleaning fee" })
    .locator("xpath=following-sibling::p[1]");
  private totalBeforeTaxes = this.page
    .locator("p")
    .filter({ hasText: "Total before taxes" })
    .locator("xpath=following-sibling::p[1]");

  async getCheckInDate() {
    return this.getText(this.checkInDateText);
  }

  async getCheckOutDate() {
    return this.getText(this.checkOutDateText);
  }

  async openCheckInPicker() {
    await this.click(this.checkInField);
    await this.page.locator(".rdrDay:not(.rdrDayPassive)").first().waitFor({ state: "visible" });
  }

  async openCheckOutPicker() {
    // Cả 2 field dùng chung 1 lịch range - click vào field "Trả phòng" không tự mở lịch, nên luôn mở từ field "Nhận phòng"
    await this.openCheckInPicker();
  }

  // Chọn 1 ngày trong lịch (react-date-range) đang hiển thị, bỏ qua các ngày mờ (tháng khác)
  async selectCalendarDay(day: number) {
    await this.click(
      this.page
        .locator(".rdrDay:not(.rdrDayPassive)")
        .filter({ hasText: new RegExp(`^${day}$`) })
        .first(),
    );
  }

  async increaseGuests() {
    await this.click(this.guestIncreaseButton);
  }

  async decreaseGuests() {
    await this.click(this.guestDecreaseButton);
  }

  async isGuestIncreaseDisabled() {
    return this.guestIncreaseButton.isDisabled();
  }

  async isGuestDecreaseDisabled() {
    return this.guestDecreaseButton.isDisabled();
  }

  async getGuestCountText() {
    return this.getText(this.guestCountText);
  }

  async clickBook() {
    await this.click(this.bookButton);
  }

  async getNightsBreakdownText() {
    return this.getText(this.nightsBreakdownRow);
  }

  async getCleaningFeeText() {
    return this.getText(this.cleaningFeeRow);
  }

  async getTotalBeforeTaxesText() {
    return this.getText(this.totalBeforeTaxes);
  }

  // ----- Reviews / comments (RD-31-41) -----
  private loginRequiredAlert = this.page.getByText(
    "Cần đăng nhập để bình luận",
    { exact: true },
  );
  private commentTextarea = this.page.locator("textarea");
  private commentSubmitButton = this.page.getByRole("button", {
    name: /Gửi|Đăng bình luận|Submit/i,
  });
  private ratingSummary = this.page.getByText(/\(\d+\) đánh giá/).first();
  private noRatingLabel = this.page
    .getByText("Bình luận này không có đánh giá")
    .first();
  private invalidDateText = this.page.getByText("Invalid date");

  async isLoginRequiredAlertVisible() {
    return this.isVisible(this.loginRequiredAlert);
  }

  async isCommentBoxVisible() {
    return this.isVisible(this.commentTextarea);
  }

  async submitComment(text: string) {
    await this.inputText(this.commentTextarea, text);
    await this.click(this.commentSubmitButton);
  }

  async getCommentTextareaValue() {
    return this.commentTextarea.inputValue();
  }

  async getRatingSummaryText() {
    return this.getText(this.ratingSummary);
  }

  async isNoRatingLabelVisible() {
    return this.isVisible(this.noRatingLabel);
  }

  async hasInvalidDateText() {
    // Danh sách review rất dài (~424 mục, không phân trang - xem RD-37) mất thời gian render hết -
    // chờ mạng rảnh trước khi đếm để không đọc thiếu khi DOM chưa render xong toàn bộ review
    await this.page.waitForLoadState("networkidle").catch(() => {});
    return (await this.invalidDateText.count()) > 0;
  }
}
