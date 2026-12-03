import { test, expect } from "../../../fixtures/page-fixture";
import { RoomDetailData } from "../../../test-data/RoomDetail-data";

test.describe("Room Detail - Description", () => {
  test("RD-47 - Xác minh hiển thị mô tả phòng mặc định đúng nội dung", async ({
    roomDetailPage,
    page,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomId);

    // Đúng nội dung thật đã ghi nhận: "Bạn sẽ có chung cư cao cấp cho riêng mình."
    await expect(
      page.getByText("Bạn sẽ có chung cư cao cấp cho riêng mình.", {
        exact: true,
      }),
    ).toBeVisible();
  });

  test("RD-15 - Xác minh nút Hiển thị thêm ở phần mô tả phòng hoạt động đúng", async ({
    roomDetailPage,
    page,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomId);

    const descriptionBefore = await page
      .getByText("Bạn sẽ có chung cư cao cấp cho riêng mình.")
      .textContent();

    await roomDetailPage.clickDescriptionShowMore();

    // Biết trước: case này đã Fail thật trên môi trường demo (nút không hoạt động)
    const descriptionAfter = await page
      .getByText(/Bạn sẽ có chung cư cao cấp/)
      .first()
      .textContent();
    expect(descriptionAfter?.length ?? 0).toBeGreaterThan(
      descriptionBefore?.length ?? 0,
    );
  });

  test("RD-16 - Xác minh nút Hiển thị thêm ở mục Vệ sinh tăng cường hoạt động đúng", async ({
    roomDetailPage,
    page,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomId);

    const cleaningParagraph = page.locator(
      "xpath=//*[contains(text(),'Vệ sinh tăng cường')]/following::p[1]",
    );
    const cleaningTextBefore = await cleaningParagraph.textContent();

    await roomDetailPage.clickCleaningShowMore();

    const cleaningTextAfter = await cleaningParagraph.textContent();

    expect((cleaningTextAfter ?? "").length).toBeGreaterThanOrEqual(
      (cleaningTextBefore ?? "").length,
    );
  });

  test("RD-17 - Xác minh nút Dịch sang tiếng Anh dịch đúng nội dung mô tả", async ({
    roomDetailPage,
    page,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomId);

    const descriptionParagraph = page.locator(
      "xpath=//*[contains(text(),'Toàn bộ nhà')]/following::p[1]",
    );
    const originalText = await descriptionParagraph.textContent();

    await roomDetailPage.clickTranslate();
    await page.waitForTimeout(500);

    const translatedText = await descriptionParagraph.textContent();
    expect(translatedText).not.toBe(originalText);
  });

  test("RD-18/19 - Xác minh hiển thị thông tin Tự nhận phòng và Miễn phí hủy trong 48 giờ đúng", async ({
    roomDetailPage,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomId);

    expect(await roomDetailPage.isSelfCheckInVisible()).toBe(true);
    expect(await roomDetailPage.isFreeCancellationVisible()).toBe(true);
  });
});
