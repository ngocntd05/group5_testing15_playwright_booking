import { test, expect } from "../../../fixtures/page-fixture";
import { RoomDetailData } from "../../../test-data/RoomDetail-data";

test.describe("Room Detail - Responsive & loading/error states", () => {
  test("RD-38 - Xác minh hiển thị Room Detail trên màn hình mobile (responsive)", async ({
    roomDetailPage,
    page,
  }) => {
    await page.setViewportSize(RoomDetailData.mobileViewport);
    await roomDetailPage.goto(RoomDetailData.knownRoomId);

    // VP: layout không vỡ - không phát sinh scroll ngang
    // Cho phép sai số nhỏ (~scrollbar rounding), chỉ coi là vỡ layout khi lệch đáng kể
    const overflowPx = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflowPx).toBeLessThan(20);

    // Widget đặt phòng vẫn hiển thị hợp lý, không bị che khuất
    await expect(page.getByRole("button", { name: "Đặt phòng" })).toBeVisible();
  });

  test("RD-39 - Xác minh trạng thái loading khi vào trang trước khi data load xong", async ({
    roomDetailPage,
    page,
  }) => {
    // Giả lập mạng chậm: chỉ trì hoãn gọi API lấy dữ liệu (không delay app shell/JS/CSS),
    // để có thể quan sát đúng trạng thái loading trong lúc chờ data - không phải trang trắng do chưa tải xong bundle
    await page.route("**/api/**", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 3000));
      await route.continue();
    });

    const navigation = roomDetailPage.goto(RoomDetailData.knownRoomId).catch(() => {});

    // VP: có skeleton/spinner loading rõ ràng, không trắng trang/vỡ layout trong lúc chờ
    const loadingIndicator = page.locator(
      '[class*="skeleton"], [class*="spin"], [role="status"]',
    );
    await expect(loadingIndicator.first()).toBeVisible({ timeout: 2500 });

    await navigation;
  });

  test("RD-40 - Xác minh xử lý khi mất mạng/API lỗi lúc load Room Detail", async ({
    roomDetailPage,
    page,
  }) => {
    // Giả lập lỗi mạng: chặn toàn bộ request API
    await page.route("**/api/**", (route) => route.abort());

    await roomDetailPage.goto(RoomDetailData.knownRoomId);

    // VP: hiển thị thông báo lỗi thân thiện, không trắng trang/crash
    await expect(page.locator("body")).not.toBeEmpty();
    const errorMessage = page.getByText(/lỗi|không tải được|thử lại/i);
    await expect(errorMessage.first()).toBeVisible();
  });
});
