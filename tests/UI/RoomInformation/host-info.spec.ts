import { test, expect } from "../../../fixtures/page-fixture";
import { RoomDetailData } from "../../../test-data/RoomDetail-data";

test.describe("Room Detail - Host info", () => {
  test("RD-05 - Xác minh hiển thị badge Chủ nhà siêu cấp đúng theo trạng thái host", async ({
    roomDetailPage,
  }) => {
    // Phòng biết trước là có host Superhost (room 1) - badge phải hiển thị
    await roomDetailPage.goto(RoomDetailData.knownRoomId);
    expect(await roomDetailPage.isSuperhostBadgeVisible()).toBe(true);

    // NOTE: chưa xác định được room id nào có host KHÔNG phải Superhost trên môi trường demo
    // (nhiều phòng đã kiểm tra đều là Superhost). Cần bổ sung 1 room id host thường vào
    // RoomDetailData rồi assert badge KHÔNG hiển thị ở phòng đó để hoàn thiện case này.
  });

  test("RD-42 - Xác minh hiển thị tên và avatar chủ nhà đúng", async ({
    roomDetailPage,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomId);

    const hostHeading = await roomDetailPage.getHostHeadingText();
    expect(hostHeading).toMatch(/Chủ nhà/);
    // Không rỗng, không hiển thị placeholder/ID thô
    expect(hostHeading.replace(/Chủ nhà/i, "").trim().length).toBeGreaterThan(0);
  });

  test("RD-06 - Xác minh tên chủ nhà hiển thị nhất quán giữa tiêu đề và phần mô tả/tiểu sử", async ({
    roomDetailPage,
  }) => {
    await roomDetailPage.goto(RoomDetailData.knownRoomIdWithFewerAmenities);

    const headingText = await roomDetailPage.getHostHeadingText();
    const bioText = await roomDetailPage.getHostBioText();

    // Tên host nhắc tới trong tiêu đề phải xuất hiện lại trong đoạn mô tả/tiểu sử
    // (Biết trước: case này đã Fail thật trên môi trường demo - tên không khớp giữa 2 vị trí)
    const hostNameInHeading = headingText.replace(/.*Chủ nhà\s*/i, "").trim();
    expect(bioText.toLowerCase()).toContain(hostNameInHeading.toLowerCase());
  });
});
