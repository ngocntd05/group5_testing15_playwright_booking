import { test, expect } from "../../../fixtures/page-fixture";
import { RoomDetailData } from "../../../test-data/RoomDetail-data";
import { generateRandomAccount } from "../../../test-data/Authentication-data";

test.describe("Room Detail - Reviews / comments", () => {
  test("RD-31 - Xác minh khi CHƯA đăng nhập thì không thể gửi bình luận", async ({
    roomDetailPage,
  }) => {
    // Precondition: chưa đăng nhập tài khoản (mỗi test chạy trên context mới, mặc định chưa đăng nhập)
    await roomDetailPage.goto(RoomDetailData.knownRoomId);

    expect(await roomDetailPage.isLoginRequiredAlertVisible()).toBe(true);
    expect(await roomDetailPage.isCommentBoxVisible()).toBe(false);
  });

  test("RD-32a - Xác minh giới hạn độ dài nội dung bình luận", async ({
    roomDetailPage,
    registerPage,
    loginPage,
  }) => {
    // Precondition: đã đăng nhập.
    // NOTE: đã xác minh qua automation rằng đăng ký tài khoản mới (UUID) rồi đăng nhập thành công
    // (header hiển thị đúng tên, token lưu ở localStorage) nhưng khu vực bình luận vẫn hiện
    // "Cần đăng nhập để bình luận" - có sự KHÔNG NHẤT QUÁN thật giữa trạng thái đăng nhập ở header và
    // ở khu vực bình luận đối với tài khoản mới tạo (khác với tài khoản NGOC/ADS group đã dùng khi
    // execute thủ công case này trước đó). Nếu case tiếp tục fail ở bước dưới do không tìm thấy ô nhập
    // bình luận, đây là nguyên nhân thật cần báo lại nhóm, không phải lỗi script.
    const account = generateRandomAccount();
    await roomDetailPage.goto(RoomDetailData.knownRoomId);
    await registerPage.open();
    await registerPage.register(account);
    await loginPage.open();
    await loginPage.login(account.email, account.password);

    await roomDetailPage.goto(RoomDetailData.knownRoomId);
    await roomDetailPage.submitComment(RoomDetailData.longComment);

    // VP: input bị giới hạn độ dài hợp lý (không lưu nguyên 2000+ ký tự)
    // Biết trước: case này đã Fail thật trên môi trường demo (không có giới hạn độ dài nào được áp dụng)
    const savedValue = await roomDetailPage.getCommentTextareaValue();
    expect(savedValue.length).toBeLessThan(RoomDetailData.longComment.length);
  });

  test("RD-32b - Xác minh nội dung bình luận chứa thẻ HTML/script được sanitize an toàn (chống XSS)", async ({
    roomDetailPage,
    registerPage,
    loginPage,
    page,
  }) => {
    // Precondition: đã đăng nhập (xem NOTE ở RD-32a về nghi vấn không nhất quán trạng thái đăng nhập
    // giữa header và khu vực bình luận đối với tài khoản mới tạo qua automation)
    const account = generateRandomAccount();
    await roomDetailPage.goto(RoomDetailData.knownRoomId);
    await registerPage.open();
    await registerPage.register(account);
    await loginPage.open();
    await loginPage.login(account.email, account.password);

    await roomDetailPage.goto(RoomDetailData.knownRoomId);

    let dialogAppeared = false;
    page.on("dialog", async (dialog) => {
      dialogAppeared = true;
      await dialog.dismiss();
    });

    await roomDetailPage.submitComment(RoomDetailData.xssPayload);

    // VP: không có script nào được thực thi (không xuất hiện popup alert), nội dung hiển thị dạng text thuần đã escape
    expect(dialogAppeared).toBe(false);
    await expect(page.getByText(RoomDetailData.xssPayload)).toBeVisible();
  });

  test("RD-33 - Xác minh review hiển thị đúng số sao (0-5 sao) tương ứng dữ liệu", async ({
    roomDetailPage,
    page,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomId);

    const starIcons = page.locator('[aria-label="star"]');
    expect(await starIcons.count()).toBeGreaterThan(0);
  });

  test("RD-34 - Xác minh review không có rating hiển thị đúng nhãn thay vì lỗi", async ({
    roomDetailPage,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomId);

    expect(await roomDetailPage.isNoRatingLabelVisible()).toBe(true);
  });

  test("RD-35 - Xác minh thời gian đăng review hiển thị đúng định dạng", async ({
    roomDetailPage,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomId);

    // VP: không có review nào hiện "Invalid date"
    // Biết trước: case này đã Fail thật trên môi trường demo (có ít nhất 1 review "Invalid date")
    expect(await roomDetailPage.hasInvalidDateText()).toBe(false);
  });

  test("RD-36 - Xác minh rating và số lượng đánh giá hiển thị hợp lệ", async ({
    roomDetailPage,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomId);

    const summary = await roomDetailPage.getRatingSummaryText();
    const reviewCountMatch = summary.match(/\((\d+)\) đánh giá/);
    expect(reviewCountMatch).not.toBeNull();
    expect(Number(reviewCountMatch?.[1])).toBeGreaterThanOrEqual(0);
  });

  test("RD-37 - Xác minh danh sách review rất dài có phân trang/lazy-load hợp lý", async ({
    roomDetailPage,
    page,
  }) => {
    // Precondition: phòng có nhiều review (room 1 có ~424 đánh giá)
    await roomDetailPage.goto(RoomDetailData.knownRoomId);
    await page.mouse.wheel(0, 8000);

    // VP: review được phân trang/lazy-load, không render toàn bộ hàng trăm review cùng lúc
    // Biết trước: case này đã Fail thật trên môi trường demo (render toàn bộ cùng lúc, không có nút "xem thêm"/phân trang)
    const loadMoreButton = page.getByRole("button", { name: /Xem thêm|Tải thêm|Load more/i });
    await expect(loadMoreButton).toBeVisible();
  });
});
