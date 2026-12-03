import { test, expect } from "../../../fixtures/page-fixture";
import { RoomDetailData } from "../../../test-data/RoomDetail-data";
import { generateRandomAccount } from "../../../test-data/Authentication-data";

test.describe("Room Detail - Booking widget", () => {
  test("RD-23 - Xác minh chọn ngày Nhận/Trả phòng hợp lệ cập nhật giá đúng công thức", async ({
    roomDetailPage,
  }) => {
    // Test data: dùng ngày mặc định khi mở trang (Nhận phòng mặc định, Trả phòng sau 7 đêm)
    await roomDetailPage.goto(RoomDetailData.knownRoomId);

    const pricePerNightText = await roomDetailPage.getPricePerNight(); // "$28/ night"
    const pricePerNight = Number(pricePerNightText.match(/\$(\d+)/)?.[1]);

    const nightsText = await roomDetailPage.getNightsBreakdownText(); // "$28 X 7 nights"
    const nights = Number(nightsText.match(/X (\d+) nights/)?.[1]);

    const cleaningFeeText = await roomDetailPage.getCleaningFeeText(); // "$ 8"
    const cleaningFee = Number(cleaningFeeText.match(/\d+/)?.[0]);

    const totalText = await roomDetailPage.getTotalBeforeTaxesText(); // "204"
    const total = Number(totalText.match(/\d+/)?.[0]);

    // VP: Total = (giá/đêm x số đêm) + cleaning fee
    expect(total).toBe(pricePerNight * nights + cleaningFee);
  });

  test("RD-24 - Xác minh chọn ngày Trả phòng trước ngày Nhận phòng", async ({
    roomDetailPage,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomId);
    const checkIn = await roomDetailPage.getCheckInDate();
    const checkInDay = Number(checkIn.split("-")[0]);

    await roomDetailPage.openCheckOutPicker();
    await roomDetailPage.selectCalendarDay(checkInDay - 1);

    // VP: hệ thống báo lỗi/không cho chọn, không tính ra số đêm âm
    const nightsText = await roomDetailPage.getNightsBreakdownText().catch(() => "");
    const nights = Number(nightsText.match(/X (-?\d+) nights/)?.[1] ?? 0);
    expect(nights).toBeGreaterThanOrEqual(0);
  });

  test("RD-25 - Xác minh chọn ngày Nhận phòng bằng ngày Trả phòng (0 đêm)", async ({
    roomDetailPage,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomId);
    const checkIn = await roomDetailPage.getCheckInDate();
    const checkInDay = Number(checkIn.split("-")[0]);

    await roomDetailPage.openCheckOutPicker();
    await roomDetailPage.selectCalendarDay(checkInDay);

    // VP: không cho đặt 0 đêm, báo lỗi hợp lý hoặc tự động chặn lựa chọn
    const nightsText = await roomDetailPage.getNightsBreakdownText().catch(() => "");
    const nights = Number(nightsText.match(/X (\d+) nights/)?.[1] ?? -1);
    expect(nights).not.toBe(0);
  });

  test("RD-26 - Xác minh tăng số khách vượt sức chứa tối đa của phòng", async ({
    roomDetailPage,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomId);

    // Click nút '+' liên tục nhiều lần hơn mức max capacity hợp lý bất kỳ - nút '+' không set thuộc tính
    // HTML disabled (chỉ chặn bằng logic JS), nên xác minh qua hành vi thực tế: số khách phải dừng tăng ở 1 giá trị cố định
    for (let i = 0; i < 30; i++) {
      await roomDetailPage.increaseGuests();
    }
    const countAfterManyClicks = await roomDetailPage.getGuestCountText();

    await roomDetailPage.increaseGuests();
    const countAfterOneMoreClick = await roomDetailPage.getGuestCountText();

    expect(countAfterOneMoreClick).toBe(countAfterManyClicks);
  });

  test("RD-27 - Xác minh giảm số khách xuống dưới 1", async ({
    roomDetailPage,
  }) => {
    // Precondition: số khách đang = 1 (mặc định khi mở trang)
    await roomDetailPage.goto(RoomDetailData.knownRoomId);
    expect(await roomDetailPage.getGuestCountText()).toBe("1 khách");

    // Nút '-' không set thuộc tính HTML disabled - xác minh bằng hành vi: click nhiều lần vẫn không xuống dưới 1
    await roomDetailPage.decreaseGuests();
    await roomDetailPage.decreaseGuests();
    await roomDetailPage.decreaseGuests();

    expect(await roomDetailPage.getGuestCountText()).toBe("1 khách");
  });

  test("RD-28 - Xác minh widget đặt phòng luôn hiển thị (sticky) khi cuộn trang dài", async ({
    roomDetailPage,
    page,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomId);

    await page.mouse.wheel(0, 5000);

    await expect(page.getByRole("button", { name: "Đặt phòng" })).toBeInViewport();
  });

  // RD-29 - mặc định trang luôn có sẵn ngày Nhận/Trả, chưa xác định được cách đưa widget về trạng thái "chưa chọn ngày" -> chưa tự động hoá được.
  test.fixme(
    "RD-29 - Xác minh bấm Đặt phòng khi chưa chọn đủ ngày Nhận/Trả",
    async () => {},
  );

  test("RD-30 - Xác minh bấm Đặt phòng khi đã chọn đủ thông tin hợp lệ", async ({
    roomDetailPage,
    registerPage,
    loginPage,
    page,
  }) => {
    // Precondition: đã đăng nhập (thực tế bấm "Đặt phòng" khi chưa đăng nhập chỉ hiện thông báo
    // "Vui lòng đăng nhập để tiếp tục đặt phòng", không có trong Pre-Conditions gốc của case nhưng
    // là điều kiện thật của hệ thống) + ngày Nhận/Trả và số khách hợp lệ (mặc định khi mở trang)
    // NOTE: cùng nghi vấn như RD-32a/32b - tài khoản mới tạo qua automation có thể không được khu vực
    // đặt phòng nhận diện là đã đăng nhập dù header đã hiển thị đúng tên; nếu case fail do click
    // "Đặt phòng" không điều hướng, đây là nguyên nhân thật cần xác nhận lại, không phải lỗi script.
    const account = generateRandomAccount();
    await roomDetailPage.goto(RoomDetailData.knownRoomId);
    await registerPage.open();
    await registerPage.register(account);
    await loginPage.open();
    await loginPage.login(account.email, account.password);

    await roomDetailPage.goto(RoomDetailData.knownRoomId);
    const urlBeforeBooking = page.url();

    await roomDetailPage.clickBook();

    // VP: chuyển đúng sang bước Booking tiếp theo (URL thay đổi hoặc bước đặt phòng mới xuất hiện)
    await expect(page).not.toHaveURL(urlBeforeBooking);
  });
});
