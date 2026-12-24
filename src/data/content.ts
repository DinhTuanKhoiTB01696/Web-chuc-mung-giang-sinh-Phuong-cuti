/* =====================================================================
 *  NỘI DUNG CÓ THỂ CHỈNH SỬA — EDITABLE CONTENT (V4 • IG FLIPBOOK)
 *  Xưng hô 100% "tui – bà" (thỉnh thoảng "người đẹp").
 * ===================================================================== */

export interface MemorySlide {
  image: string;
  secondaryImage?: string;
  imageCaption: string;
  sticker: string; // path in /public/stickers/
  text: string;
  highlight?: string;
  nextButtonText: string;
}

export interface MemoryChapter {
  id: number;
  orbLabel: string;
  dateTag: string;
  title: string;
  slides: MemorySlide[];
}

export const SITE_CONFIG = {
  recipientName: "Nguyễn Mỹ Phương",
  introEyebrow: "25 • 12 • 2026",
  introSubtitle: "Tui có làm 6 mảnh ký ức nhỏ màu hồng riêng cho bà. Nhấn giữ trái tim để mở nhé 🫶",
  introHint: "Nhấn giữ trái tim để mở góc nhỏ này 💗",
  introTapHint: "Giữ lâu thêm chút xíu nữa nha bà 🫣",
  headerTitle: "Góc nhỏ màu hồng • Mỹ Phương 💗",
  lockedToast: "Mở mảnh trước đã nha bà ơi 🫣",
  universeHint: "Chạm vào mảnh đang sáng trên cây thông để mở theo thứ tự 1 → 6 nhé 🫶",
  senderName: "Khôi",
};

export const MEMORY_CHAPTERS: MemoryChapter[] = [
  {
    id: 1,
    orbLabel: "01 • Người đẹp",
    dateTag: "Mảnh đầu tiên",
    title: "Sao tui cứ hay gọi bà là 'người đẹp'",
    slides: [
      {
        image: "/images/01-ao-dai.jpg",
        imageCaption: "Đúng chuẩn người đẹp luôn á 😳",
        sticker: "/stickers/cat-flower.png",
        text: "Ban đầu gọi bà là 'người đẹp' cũng có chút trêu cho vui miệng, nhưng càng nói chuyện tui càng thấy bà cuốn theo một kiểu rất riêng 💗",
        nextButtonText: "Sao nữa nói nghe coi →",
      },
      {
        image: "/images/02-window-smile.jpg",
        imageCaption: "Cá tính riêng không lẫn vào đâu",
        sticker: "/stickers/cat-camera.png",
        text: "Bà thẳng thắn, có sao nói vậy, không điệu đà bánh bèo — đôi lúc mạnh mẽ tới mức tui cũng nể, nhưng vẫn có mấy nét dễ thương xỉu luôn 🫣",
        highlight: "Ở cạnh bà tui thấy thoải mái vì chẳng ai phải diễn vai gì cả.",
        nextButtonText: "Mở mảnh số 2 nhé →",
      },
    ],
  },
  {
    id: 2,
    orbLabel: "02 • 13/12 King BBQ",
    dateTag: "13 tháng 12",
    title: "King BBQ, Nhà Tù Hạnh Phúc & Chuyến xe về",
    slides: [
      {
        image: "/images/03-king-bbq-selfie.jpg",
        imageCaption: "King BBQ Vincom Biên Hòa • 13/12",
        sticker: "/stickers/cat-heart.png",
        text: "Bữa 13/12 đi ăn nướng xèo xèo ở King BBQ, cười tươi rói cả buổi luôn 😋",
        nextButtonText: "Coi bà chụp Locket nè →",
      },
      {
        image: "/images/04-king-bbq-locket.jpg",
        imageCaption: "Caption: 'Mãn nguyện rồi :))'",
        sticker: "/stickers/cat-bouquet.png",
        text: "Bà đăng Locket ghi 'Mãn nguyện rồi :))' làm tui đọc xong ngồi cười như bị khùng tới tận tối 🤡💗",
        nextButtonText: "Tới khúc rạp phim nha →",
      },
      {
        image: "/images/05-noel-mirror.jpg",
        secondaryImage: "/images/06-movie-screen.jpg",
        imageCaption: "Nhà Tù Hạnh Phúc & cái nắm tay 🫶",
        sticker: "/stickers/cat-envelope.png",
        text: "Vào rạp coi Nhà Tù Hạnh Phúc, thú thật tui chẳng nhớ phim hay cỡ nào bằng lúc được nắm tay bà — vừa ấm vừa mềm 😮‍💨 Rồi lúc chở bà về tui bảo ôm tui kẻo ngã, nói cho oai vậy thôi chứ thật ra tui muốn bà ngồi gần hơn xíu 😅",
        highlight: "Không cần hẹn cầu kỳ, chỉ cần đi ăn, coi phim rồi chở bà về vậy thôi mà tui nhớ mãi.",
        nextButtonText: "Qua mảnh số 3 nè →",
      },
    ],
  },
  {
    id: 3,
    orbLabel: "03 • Vụ tô bánh canh",
    dateTag: "15 tháng 12",
    title: "Bị Google Maps 'scam' & chuyện con tôm",
    slides: [
      {
        image: "/images/07-banh-canh.jpg",
        imageCaption: "Vẫn được bà chấm 5 sao ⭐⭐⭐⭐⭐",
        sticker: "/stickers/cat-flower.png",
        text: "Hôm 15/12 tui đi mua tô bánh canh cho bà mà bị anh Google Maps chỉ đi lạc chỗ không ngon nhất, scam tui mất quá trời thời gian luôn 🤡🐧",
        nextButtonText: "Tui có lời muốn nói 😅 →",
      },
      {
        image: "/images/07-banh-canh.jpg",
        imageCaption: "Lần sau tui rút kinh nghiệm!",
        sticker: "/stickers/cat-heart.png",
        text: "Nghe bà bảo ngon nhưng mỗi tội phải tự bóp vỏ tôm — tui xin lũi vì những sự bất tiện này nha 🫣 Lần sau tui tìm đúng quán xịn, khỏi để bà cực nữa 🫶",
        highlight: "Mấy chuyện nhỏ xíu vậy thôi nhưng bà vui là tui thấy bõ công rồi.",
        nextButtonText: "Qua mảnh số 4 nha →",
      },
    ],
  },
  {
    id: 4,
    orbLabel: "04 • Điều tui để ý",
    dateTag: "Nhỏ xíu mà thật",
    title: "Mấy thứ tui âm thầm để ý ở bà",
    slides: [
      {
        image: "/images/08-kitty-locket.jpg",
        imageCaption: "Bó hoa Hello Kitty 5 sao 💗",
        sticker: "/stickers/cat-bouquet.png",
        text: "Tui biết bà ít khi nói thẳng ra là mình muốn gì hay cần gì. Nên tui hay để ý mấy thứ bà đăng lại trên TikTok với story FB để hiểu bà hơn từng chút một 🥸",
        highlight: "Người thương bà thật lòng sẽ luôn để ý cả những điều nhỏ xíu mà bà tưởng không ai quan tâm.",
        nextButtonText: "Qua mảnh số 5 nhé →",
      },
    ],
  },
  {
    id: 5,
    orbLabel: "05 • Lúc bà mệt",
    dateTag: "Góc bình yên",
    title: "Khỏi cần gồng, khỏi cần ngại",
    slides: [
      {
        image: "/images/09-lake-sunset.jpg",
        imageCaption: "Đôi lúc nghỉ ngơi chút nha",
        sticker: "/stickers/cat-envelope.png",
        text: "Bình thường bà hay tỏ ra cứng rắn, nhưng tui biết vẫn có những lúc bà chênh vênh hay tự ti. Cảm ơn bà vì đã tin tưởng kể cho tui nghe 🫶",
        highlight:
          "Ngoài kia bà mạnh mẽ đủ rồi. Lúc nào mệt quá cứ quăng bớt qua đây tui nghe — tui không đánh giá, cũng không bỏ đi đâu.",
        nextButtonText: "Tới mảnh cuối rồi nè →",
      },
    ],
  },
  {
    id: 6,
    orbLabel: "06 • Noel 2026",
    dateTag: "Chân thành & Thực tế",
    title: "Thật lòng không màu mè & Chúc bà giàu to",
    slides: [
      {
        image: "/images/10-graduation.jpg",
        imageCaption: "Vía giàu 2026 cho Nguyễn Mỹ Phương 💸",
        sticker: "/stickers/cat-heart.png",
        text: "Giáng Sinh này chúc bà luôn giữ cá tính riêng, bớt tự ti lại chút, bình an hơn — và kiếm được thật nhiều tiền để thích món gì màu hồng là chốt đơn không cần nhìn giá! 💗",
        nextButtonText: "Lời cuối tui muốn gửi →",
      },
      {
        image: "/images/10-graduation.jpg",
        imageCaption: "Tự do lựa chọn nhé bà",
        sticker: "/stickers/cat-bouquet.png",
        text: "Tui làm góc nhỏ này không phải để ép bà phải vội chọn tui hay tạo áp lực gì đâu. Trải nghiệm xong thấy sao bà cứ tự nhiên nói ra suy nghĩ của bà nhé — tui luôn tôn trọng mọi lựa chọn của bà 🫶",
        highlight: "Nếu trên đoạn đường sắp tới bà cần một người đi cùng thật lòng nhất, quay lại là thấy tui ở đây.",
        nextButtonText: "Mở bất ngờ cuối cùng 💗",
      },
    ],
  },
];

export const FINALE_CONFIG = {
  eyebrow: "ĐÃ MỞ TRỌN 6/6 MẢNH KÝ ỨC • NOEL 2026",
  title: "Merry Christmas, Người Đẹp 💗",
  heartfeltNote: "Đọc xong thấy sao thì cứ nhắn cho tui nha, không ép đâu 🫶",
  acceptButton: "Chốt kèo bữa sau đi chơi tiếp 😋",
  rejectInitial: "Từ chối 🗿",
  rejectCycle: ["Bấm lộn ròi đó 🤡", "Đừng bấm cái này mà 😅", "Cho tui 1 cơ hội đi mà 🫣"],
  certificateTitle: "Chứng Nhận Kèo Hẹn",
  certificateSubtitle: "Đã chốt thành công giữa Khôi & Nguyễn Mỹ Phương 💗",
  certificateBody:
    "Bà đã chính thức chốt kèo đi chơi tiếp rồi đó nha 😋 Lần sau tui hứa tìm đúng quán xịn, không để Google Maps scam nữa đâu 🤡🫶",
  certificateFooter: "Bà cứ chọn món & giờ rảnh — tài xế riêng sẵn sàng đón 💗",
};

export const COMFORT_NOTES: string[] = [
  "Bà mạnh mẽ quen rồi nên hay quên là mình cũng được phép mệt. Hôm nay nghỉ ngơi chút đi nha 🫶",
  "Đừng tự so sánh mình với ai khác. Cá tính thẳng thắn và cái nét riêng của bà là thứ người khác muốn bắt chước cũng không được đâu 💗",
  "Nếu hôm nay có ai làm bà tụt mood, kể tui nghe đi — tui đứng về phe bà vô điều kiện 🥸",
  "Thở sâu một cái 😮‍💨 Chuyện hôm nay tệ thì mai làm lại, còn bà vẫn luôn rất giỏi và rất xứng đáng được đối xử dịu dàng.",
  "Đói thì đi ăn liền đi nha người đẹp, ăn no rồi mới có sức kiếm nhiều tiền mua đồ màu hồng chứ 😋",
  "Có những lúc chẳng cần cố tỏ ra ổn đâu. Lúc nào muốn im lặng hoặc muốn than trời, cứ nhắn tui 🫶",
  "Nhắc nhẹ: bữa 13/12 bà cười tươi lắm, nhớ giữ nụ cười đó nha 😳💗",
  "Bà không cần phải vội vàng đưa ra quyết định gì cả. Tui vẫn ở đây, bình tĩnh và thật lòng.",
];

export const WEALTH_TICKET = {
  title: "Bùa Vía Giàu 2026",
  subtitle: "Cấp riêng cho Nguyễn Mỹ Phương",
  message:
    "Chúc bà năm 2026 tiền vô như nước, ví luôn dày, làm gì cũng hanh thông — thích món gì màu hồng là chốt đơn cái rụp không cần nhìn giá! 💸💗",
  footer: "Có hiệu lực suốt 365 ngày • Ký tên: Khôi 🫶",
};
