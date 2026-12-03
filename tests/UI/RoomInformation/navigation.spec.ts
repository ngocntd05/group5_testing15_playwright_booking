import { test, expect } from "../../../fixtures/page-fixture";
import { RoomDetailData } from "../../../test-data/RoomDetail-data";

test.describe("Room Detail - Navigation", () => {
  test("RD-41 - Xác minh điều hướng từ Room List vào Room Detail", async ({
    roomListPage,
    page,
  }) => {
    // Bước 1-2: truy cập danh sách phòng, click vào 1 card phòng bất kỳ
    await roomListPage.gotoLocation(RoomDetailData.location);
    const cardHref = await roomListPage.getRoomCardHref(0);
    await roomListPage.clickRoomCard(0);

    // VP: điều hướng đúng sang /room-detail/{id} của đúng phòng vừa click
    expect(cardHref).toMatch(/^\/room-detail\/\d+$/);
    await expect(page).toHaveURL(new RegExp(`${cardHref}$`));
  });

  test("RD-01/02/03 - Xác minh thông tin cơ bản của phòng khớp giữa Room List và Room Detail", async ({
    roomListPage,
    roomDetailPage,
  }) => {
    await roomListPage.gotoLocation(RoomDetailData.location);
    const cardText = await roomListPage.getRoomCardTitle(0);
    await roomListPage.clickRoomCard(0);

    // VP: tiêu đề trên Room Detail phải khớp với tiêu đề đã hiển thị trên card
    const detailTitle = await roomDetailPage.getTitle();
    expect(cardText).toContain(detailTitle);

    // VP: giá/đêm và thông tin khách/phòng ngủ/giường/phòng tắm hiển thị đúng định dạng, không rỗng
    expect(await roomDetailPage.getPricePerNight()).toMatch(/\$\d+\s*\/\s*night/);
    expect(await roomDetailPage.getGuestInfo()).toMatch(/Khách/);
  });

  test("RD-04 - Xác minh click vào địa điểm điều hướng đúng sang trang danh sách khu vực", async ({
    roomDetailPage,
    page,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomId);
    await roomDetailPage.clickLocation();

    await expect(page).toHaveURL(/\/rooms\/[a-z-]+$/);
  });

  test("RD-07 - Xác minh truy cập Room Detail bằng URL trực tiếp với ID hợp lệ", async ({
    roomDetailPage,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomId);

    const title = await roomDetailPage.getTitle();
    expect(title.length).toBeGreaterThan(0);
  });

  test("RD-08 - Xác minh truy cập Room Detail với ID không tồn tại", async ({
    roomDetailPage,
    page,
  }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (err) => pageErrors.push(err));

    await roomDetailPage.goto(RoomDetailData.invalidRoomIds.notFound);

    // VP: không crash trắng trang (không có uncaught exception), có nội dung hiển thị (404/thông báo lỗi)
    expect(pageErrors, "Trang không được crash với uncaught exception").toHaveLength(0);
    await expect(page.locator("body")).not.toBeEmpty();
  });

  test("RD-09 - Xác minh truy cập Room Detail với ID không hợp lệ (chuỗi ký tự, số âm)", async ({
    roomDetailPage,
    page,
  }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (err) => pageErrors.push(err));

    await roomDetailPage.goto(RoomDetailData.invalidRoomIds.nonNumeric);
    await roomDetailPage.goto(RoomDetailData.invalidRoomIds.negative);

    expect(pageErrors, "Trang không được crash với uncaught exception").toHaveLength(0);
  });

  test("RD-10 - Xác minh refresh (F5) trang Room Detail vẫn giữ đúng dữ liệu phòng", async ({
    roomDetailPage,
    page,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomId);
    const titleBeforeReload = await roomDetailPage.getTitle();

    await page.reload();
    await page.waitForLoadState("networkidle").catch(() => {});

    const titleAfterReload = await roomDetailPage.getTitle();
    expect(titleAfterReload).toBe(titleBeforeReload);
  });

  test("RD-43 - Xác minh quay lại Room List bằng nút Back của trình duyệt", async ({
    roomListPage,
    page,
  }) => {
    await roomListPage.gotoLocation(RoomDetailData.location);
    await roomListPage.clickRoomCard(0);
    await expect(page).toHaveURL(/\/room-detail\/\d+$/);

    await page.goBack();

    await expect(page).toHaveURL(new RegExp(`/rooms/${RoomDetailData.location}$`));
  });
});
