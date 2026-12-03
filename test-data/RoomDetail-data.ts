export const RoomDetailData = {
  // Phòng có sẵn dữ liệu thật, dùng để đối chiếu (theo Actual Results đã ghi nhận trong file testcase mẫu)
  knownRoomId: 1,
  knownRoomIdWithFewerAmenities: 3,
  location: "ho-chi-minh",

  invalidRoomIds: {
    notFound: "999999999",
    nonNumeric: "abc",
    negative: "-1",
  },

  xssPayload: '<script>alert("XSS")</script>',
  longComment: "A".repeat(2000),

  messages: {
    loginRequiredForComment: "Cần đăng nhập để bình luận",
    noRatingLabel: "Bình luận này không có đánh giá",
  },

  mobileViewport: { width: 375, height: 812 },
};
