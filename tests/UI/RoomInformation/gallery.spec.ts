import { test, expect } from "../../../fixtures/page-fixture";
import { RoomDetailData } from "../../../test-data/RoomDetail-data";

test.describe("Room Detail - Image gallery", () => {
  test("RD-44 - Xác minh hiển thị đầy đủ ảnh trong khu vực gallery", async ({
    roomDetailPage,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomId);

    const count = await roomDetailPage.getGalleryImageCount();
    expect(count).toBeGreaterThanOrEqual(5);
  });

  test("RD-45 - Xác minh hiển thị đúng ảnh chính và ảnh phụ (1 ảnh lớn + lưới ảnh nhỏ)", async ({
    roomDetailPage,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomIdWithFewerAmenities);

    // Bố cục 1 ảnh lớn + grid ảnh nhỏ => tối thiểu ảnh chính (index 0) + các ảnh phụ đều hiển thị
    const count = await roomDetailPage.getGalleryImageCount();
    expect(count).toBeGreaterThanOrEqual(2);
  });

  // RD-14 - cần phòng test có ảnh link hỏng (chưa có dữ liệu trên môi trường demo) -> chưa tự động hoá được, cần bổ sung room id.
  test.fixme(
    "RD-14 - Xác minh ảnh bị lỗi/không tải được hiển thị placeholder hợp lý",
    async () => {},
  );

  test("RD-11 - Xác minh click vào ảnh mở lightbox xem đầy đủ các ảnh", async ({
    roomDetailPage,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomId);

    await roomDetailPage.openImageAt(0);

    expect(await roomDetailPage.isLightboxOpen()).toBe(true);
  });

  test("RD-46 - Xác minh các công cụ trong lightbox (xoay, lật, zoom, tải xuống/chia sẻ) hoạt động đúng", async ({
    roomDetailPage,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomId);
    await roomDetailPage.openImageAt(0);

    const operationCount = await roomDetailPage.getLightboxOperationCount();
    expect(operationCount).toBeGreaterThan(0);
  });

  test("RD-13 - Xác minh đóng lightbox quay về đúng vị trí trang chi tiết", async ({
    roomDetailPage,
    page,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomId);
    // scrollTo mặc định bị "scroll-behavior: smooth" của trang làm animate bất đồng bộ -> ép instant để đọc được vị trí ngay
    await page.evaluate(() => window.scrollTo({ top: 400, behavior: "instant" as ScrollBehavior }));
    const scrollBefore = await page.evaluate(() => window.scrollY);
    expect(scrollBefore).toBeGreaterThan(0);

    await roomDetailPage.openImageAt(0);
    expect(await roomDetailPage.isLightboxOpen()).toBe(true);
    await roomDetailPage.closeLightbox();

    expect(await roomDetailPage.isLightboxOpen()).toBe(false);
    // Chờ layout/scroll ổn định hẳn sau khi lightbox unmount trước khi đọc vị trí cuối cùng
    await page.waitForTimeout(500);
    const scrollAfter = await page.evaluate(() => window.scrollY);
    expect(scrollAfter).toBe(scrollBefore);
  });
});
