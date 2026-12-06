export const PLAY_CHAT_PHRASES: string[] = [
  'Đánh Nè',
  'Chịu Thôi Kkk',
  'Tới Luôn Nè',
  'Cho Mày Chừa',
  'Chơi Nổi Không',
  'Đỡ Nổi Không Đây',
  'Nhẹ Nhàng Thôi Nha',
  'Lên Đạn Rồi Đó',
  'Có Ngon Thì Đè Đi',
  'Coi Chừng Cháy Túi',
  'Bài Đẹp Quá Trời',
  'Thử Sức Coi Sao',
  'Cho Bít Tay Nè',
  'Đừng Hòng Thoát Nhé',
  'Xả Hàng Thôi Nào',
  'Vào Cầu Rồi Nha',
  'Nhanh Tay Kẻo Trễ',
  'Đánh Cho Vui Cửa Vui Nhà',
  'Lượt Này Của Tôi',
  'Bắt Được Không Nè',
  'Cứ Từ Từ Mà Hưởng',
  'Chạy Đâu Cho Thoát',
];

export const PASS_CHAT_PHRASES: string[] = [
  'Oài Thua Rồi',
  'Không Có Luôn Trời',
  'Thôi Chịu',
  'Qua Luôn Bác Tài',
  'Đen Thiệt Rồi',
  'Moa Ơi Cứu Con',
  'Lạy Chúa Oài !...',
  'Đen Hết Sức',
  'Ức Ghê Luôn Á',
  'Bài Gì Kỳ Cục Vậy',
  'Hừ! Tới Lượt Sao Đỡ',
  'Chịu Thua Pha Này',
];

export const CHOP_3_PAIR_PHRASES: string[] = [
  'Chết Mày Nè Con',
  'Lụm Lúa',
  'Sấm Sét Giáng Xuống!',
];

export const CHOP_BIG_PHRASES: string[] = [
  'Ha Ha Ha',
  'Ka Ka Ka',
  'Lúa Về Rồi',
  'Không Thoát Đâu Con Trai',
  'Định Mệnh Thôi KK',
  'Trời Giáng Nè He He!...',
  'Dìm Chết Mày',
  'Thiên Lôi Đánh Trúng Rồi!',
];

export const CHOPPED_ANGRY_PHRASES: string[] = [
  'Tức Muốn Nổ Luôn!',
  'Cay Cú Quá Đi Mất!',
  'Trời Ơi Là Trời Đau Quá!',
  'Đợi Đấy Tao Báo Thù!',
  'Mất Tiền Oan Rồi Huhuhu!',
  'Sao Lại Có Hàng Chặt Vậy!',
];

export function pickRandomPhrase(list: string[]): string {
  return list[Math.floor(Math.random() * list.length)];
}
