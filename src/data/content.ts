/* =====================================================================
 *  NỘI DUNG CÓ THỂ CHỈNH SỬA — EDITABLE CONTENT (V3 • PINK ATELIER)
 *  Toàn bộ chữ, ảnh Polaroid, hộp khi bà mệt & Bùa Vía Giàu nằm ở đây.
 * ===================================================================== */

export interface MemoryLetter {
  id: number;
  label: string;
  dateTag: string;
  title: string;
  image: string;
  secondaryImage?: string;
  paragraphs: string[];
  highlightedLine: string;
  signature: string;
}

export interface TreePolaroidItem {
  id: number;
  caption: string;
  subCaption: string;
  image: string;
  letterId: number;
  isHero?: boolean;
  isBlank?: boolean;
  blankText?: string;
}

export const SITE_CONFIG = {
  recipientName: "Nguyễn Mỹ Phương",
  introEyebrow: "24 • 12 • 2026",
  introSubtitle: "Tui có làm một góc nhỏ màu hồng riêng cho bà. Nhấn giữ trái tim để mở nhé.",
  introHint: "Nhấn giữ trái tim để mở góc nhỏ này",
  introTapHint: "Giữ thêm một chút nữa nha bà",
  headerTitle: "Góc nhỏ màu hồng • Mỹ Phương",
  universeHint: "Xoay cây thông và chạm vào những tấm Polaroid đang treo nhé",
  senderName: "Khôi",
};

export const MEMORY_LETTERS: MemoryLetter[] = [
  {
    id: 1,
    label: "01 • Người đẹp",
    dateTag: "Ấn tượng đầu tiên",
    title: "Sao tui cứ hay gọi bà là 'người đẹp'",
    image: "/images/01-ao-dai.jpg",
    secondaryImage: "/images/02-window-smile.jpg",
    paragraphs: [
      "Ban đầu gọi bà là 'người đẹp' cũng có chút trêu cho vui miệng, nhưng càng nói chuyện tui càng thấy bà cuốn theo một kiểu rất riêng.",
      "Bà thẳng thắn, có sao nói vậy, không kiểu điệu đà hay nũng nịu bánh bèo gì cả — đôi lúc mạnh mẽ tới mức tui cũng nể, nhưng vẫn có những nét dễ thương mà chắc chính bà cũng không để ý đâu.",
    ],
    highlightedLine: "Ở cạnh một người thẳng thắn như bà, tui thấy thoải mái vì chẳng ai phải diễn vai gì cả.",
    signature: "Khôi",
  },
  {
    id: 2,
    label: "02 • 13/12 • King BBQ",
    dateTag: "13 tháng 12",
    title: "King BBQ, Nhà Tù Hạnh Phúc & Chuyến xe về",
    image: "/images/03-king-bbq-selfie.jpg",
    paragraphs: [
      "Bữa 13/12 tụi mình đi ăn nướng ở King BBQ Vincom Biên Hòa, bà chụp lên Locket ghi 'Mãn nguyện rồi :))' làm tui đọc xong cười mãi tới tối.",
      "Xong qua rạp coi Nhà Tù Hạnh Phúc — phim hay tới đâu tui cũng không nhớ bằng lúc được nắm tay bà trong rạp. Tay bà vừa ấm vừa mềm, cảm giác bình yên tới mức tui chỉ muốn bộ phim dài thêm chút nữa.",
      "Lúc chở bà về, tui bảo bà ôm tui kẻo ngã — nói sợ ngã cho oai thôi chứ thật ra tui cũng hơi ích kỷ, muốn bà ngồi gần hơn xíu.",
    ],
    highlightedLine:
      "Không cần buổi hẹn quá cầu kỳ, chỉ cần ăn chung, coi phim chung rồi chở bà về vậy thôi mà tui nhớ tới tận bây giờ.",
    signature: "Tài xế riêng của bà",
  },
  {
    id: 3,
    label: "03 • Đêm Noel rạp phim",
    dateTag: "Kỷ niệm nhỏ",
    title: "Mấy điều nhỏ xíu tui luôn để ý",
    image: "/images/05-kitty-locket.jpg",
    secondaryImage: "/images/04-noel-mirror.jpg",
    paragraphs: [
      "Bó hoa gấu Hello Kitty màu hồng bà chấm 5 sao trên Locket, mấy clip bà hay repost trên TikTok, hay câu bà đăng đùa 'ai cao hơn mình thì Noel này tặng quà nha mình không ngại đâu' — tui đều để ý hết đó.",
      "Không phải vì rảnh soi đâu, mà tại tui thật sự muốn hiểu bà thích gì, vui vì điều gì, và lúc nào thì bà đang giấu chuyện buồn.",
    ],
    highlightedLine: "Người thương bà thật lòng sẽ luôn để ý cả những điều nhỏ xíu mà bà tưởng không ai quan tâm.",
    signature: "Khôi",
  },
  {
    id: 4,
    label: "04 • Gửi lúc bà mệt",
    dateTag: "Đọc khi tụt mood",
    title: "Khỏi cần gồng, khỏi cần ngại",
    image: "/images/06-lake-sunset.jpg",
    paragraphs: [
      "Tui biết bình thường bà hay tỏ ra cứng rắn, tự lo mọi thứ, nhưng cũng có những lúc bà chênh vênh, tự ti rồi kể tâm trạng của bà cho tui nghe. Cảm ơn bà vì đã đủ tin tưởng để cho tui thấy cả phần yếu đuối đó.",
      "Tui không giỏi nói mấy câu động viên sáo rỗng đâu. Tui chỉ muốn nói thật: bà không cần phải hoàn hảo trong mắt tất cả mọi người mới xứng đáng được trân trọng.",
    ],
    highlightedLine:
      "Ngoài kia bà mạnh mẽ đủ rồi. Lúc nào mệt quá thì cứ quăng bớt qua đây tui nghe — tui không đánh giá, cũng không bỏ đi đâu.",
    signature: "Luôn ở đây nghe bà",
  },
  {
    id: 5,
    label: "05 • Giáng Sinh 2026",
    dateTag: "Lời chúc thực tế",
    title: "Thật lòng không màu mè & Chúc bà giàu to",
    image: "/images/07-graduation.jpg",
    paragraphs: [
      "Tui làm góc nhỏ màu hồng này không phải để tạo áp lực hay bắt bà phải vội vàng chọn ai đâu. Tui biết bà còn nhiều điều phải suy nghĩ, và tui hoàn toàn tôn trọng điều đó.",
      "Tui chỉ muốn dùng hành động thật để bà thấy: giữa bao nhiêu người ngoài kia, tình cảm của tui là đồ thật — không hứa suông, không giả chân, và tui muốn đồng hành cùng bà đường dài.",
      "Giáng Sinh này chúc Nguyễn Mỹ Phương lúc nào cũng giữ được cá tính riêng, bớt tự ti lại một chút, bình an hơn — và quan trọng nhất là kiếm được thật nhiều tiền để thích món gì màu hồng là mua không cần nhìn giá.",
    ],
    highlightedLine:
      "Tui không hối thúc gì đâu. Chỉ là trên đoạn đường sắp tới, nếu bà cần một người đi cùng thật lòng nhất, quay lại là thấy tui ở đây.",
    signature: "Chân thành, Khôi",
  },
  {
    id: 6,
    label: "06 • Tấm ảnh còn trống",
    dateTag: "Hẹn lần tới",
    title: "Chỗ này dành cho buổi đi chơi tiếp theo",
    image: "",
    paragraphs: [
      "Trên cây thông này tui chừa sẵn một khung ảnh còn trống.",
      "Nếu sau Noel này bà thấy rảnh và muốn đi ăn ngon tiếp (hay đi coi phim gì đó, hoặc ăn tô bánh canh chả tôm 5 sao cũng được), bà cứ nhắn tui một tiếng.",
    ],
    highlightedLine: "Không ép đâu, chừng nào bà thấy thoải mái nhất thì mình đi nhé.",
    signature: "Đợi tin nhắn của bà",
  },
];

/** 7 khung Polaroid vật lý treo trực tiếp trên các tán cây thông hồng */
export const TREE_POLAROIDS: TreePolaroidItem[] = [
  {
    id: 1,
    caption: "Người đẹp",
    subCaption: "01",
    image: "/images/01-ao-dai.jpg",
    letterId: 1,
  },
  {
    id: 2,
    caption: "Nét riêng",
    subCaption: "02",
    image: "/images/02-window-smile.jpg",
    letterId: 1,
  },
  {
    id: 3,
    caption: "13/12 • King BBQ",
    subCaption: "03",
    image: "/images/03-king-bbq-selfie.jpg",
    letterId: 2,
    isHero: true,
  },
  {
    id: 4,
    caption: "Noel rạp phim",
    subCaption: "04",
    image: "/images/04-noel-mirror.jpg",
    letterId: 3,
  },
  {
    id: 5,
    caption: "Hello Kitty 5 sao",
    subCaption: "05",
    image: "/images/05-kitty-locket.jpg",
    letterId: 3,
  },
  {
    id: 6,
    caption: "Gửi lúc bà mệt",
    subCaption: "06",
    image: "/images/06-lake-sunset.jpg",
    letterId: 4,
  },
  {
    id: 7,
    caption: "Hẹn lần tới",
    subCaption: "07",
    image: "",
    letterId: 6,
    isBlank: true,
    blankText: "Dành cho buổi đi chơi tiếp theo — nếu bà chịu đi cùng tui",
  },
];

export const COMFORT_NOTES: string[] = [
  "Bà mạnh mẽ quen rồi nên hay quên là mình cũng được phép mệt. Hôm nay nghỉ ngơi chút đi nha.",
  "Đừng tự so sánh mình với ai khác. Cá tính thẳng thắn và cái nét riêng của bà là thứ người khác muốn bắt chước cũng không được đâu.",
  "Nếu hôm nay có ai làm bà tụt mood, kể tui nghe đi — tui đứng về phe bà vô điều kiện.",
  "Thở sâu một cái. Chuyện hôm nay tệ thì mai làm lại, còn bà vẫn luôn rất giỏi và rất xứng đáng được đối xử dịu dàng.",
  "Đói thì đi ăn liền đi nha người đẹp, ăn no rồi mới có sức kiếm nhiều tiền mua đồ màu hồng chứ.",
  "Có những lúc chẳng cần cố tỏ ra ổn đâu. Lúc nào muốn im lặng hoặc muốn than trời, cứ nhắn tui.",
  "Nhắc nhẹ: bữa 13/12 bà cười tươi lắm, nhớ giữ nụ cười đó nha.",
  "Bà không cần phải vội vàng đưa ra quyết định gì cả. Tui vẫn ở đây, bình tĩnh và thật lòng.",
];

export const WEALTH_TICKET = {
  title: "Bùa Vía Giàu 2026",
  subtitle: "Cấp riêng cho Nguyễn Mỹ Phương",
  message:
    "Chúc bà năm 2026 tiền vô như nước, ví luôn dày, làm gì cũng hanh thông — thích món gì màu hồng là chốt đơn cái rụp không cần nhìn giá!",
  footer: "Có hiệu lực suốt 365 ngày • Ký tên: Khôi",
};
