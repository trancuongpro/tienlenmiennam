import { Gender } from '../types/game';
import { FEATURED_3D_AVATARS, pickRandomAvatar } from './avatarCatalog';

export const AVATAR_ASSETS = FEATURED_3D_AVATARS;

// 100 Authentic Vietnamese Male Names (Title Case)
export const VIETNAMESE_MALE_NAMES: string[] = [
  'Minh Tuấn', 'Hoàng Nam', 'Đức Anh', 'Quốc Bảo', 'Gia Huy',
  'Trung Kiên', 'Thành Đạt', 'Văn Hùng', 'Hữu Phước', 'Tuấn Kiệt',
  'Nhật Minh', 'Quang Vinh', 'Tấn Phát', 'Công Danh', 'Bảo Long',
  'Khánh Duy', 'Hải Đăng', 'Thiên Ân', 'Anh Khoa', 'Trọng Nghĩa',
  'Đình Phong', 'Phúc Thịnh', 'Ngọc Sơn', 'Thanh Tùng', 'Chí Dũng',
  'Mạnh Cường', 'Việt Hoàng', 'Xuân Trường', 'Tiến Dũng', 'Quốc Toản',
  'Huy Hoàng', 'Khôi Nguyên', 'Thái Bình', 'Sỹ Luân', 'Bá Thắng',
  'Duy Khánh', 'Hoài Nam', 'Minh Triết', 'Phước Sang', 'Lâm Phong',
  'Thế Vinh', 'Kiên Trung', 'Vũ Linh', 'Hồng Quân', 'Cao Thắng',
  'Đông Hải', 'Nhật Hào', 'Quốc Hưng', 'Chấn Phong', 'Quang Hải',
  'Thanh Bình', 'Đình Tùng', 'Minh Khang', 'Hữu Nghĩa', 'Tuấn Anh',
  'Bảo Khánh', 'Hoàng Phúc', 'Gia Bảo', 'Văn Khoa', 'Thành Công',
  'Đức Thịnh', 'Quốc Việt', 'Minh Hiếu', 'Trí Dũng', 'Xuân Bắc',
  'Ngọc Hải', 'Tiến Đạt', 'Trung Hiếu', 'Anh Tuấn', 'Thái Sơn',
  'Hoàng Minh', 'Quang Huy', 'Văn Toàn', 'Phú Quý', 'Hải Nam',
  'Đăng Khoa', 'Bảo Lâm', 'Chí Thiện', 'Mạnh Hùng', 'Tấn Tài',
  'Thanh Phong', 'Duy Mạnh', 'Hữu Thắng', 'Quốc Huy', 'Minh Quân',
  'Đức Mạnh', 'Gia Hưng', 'Hoàng Long', 'Nhật Quang', 'Thiên Bảo',
  'Việt Anh', 'Công Phượng', 'Bình Minh', 'Phúc Lâm', 'Trường Giang',
  'Quốc Trung', 'Thanh Liêm', 'Hữu Tâm', 'Khắc Việt', 'Tuấn Tú',
];

// 100 Authentic Vietnamese Female Names (Title Case)
export const VIETNAMESE_FEMALE_NAMES: string[] = [
  'Ngọc Lan', 'Thảo Vy', 'Minh Thư', 'Khánh Linh', 'Bảo Ngọc',
  'Thanh Hằng', 'Phương Anh', 'Thùy Dung', 'Hồng Nhung', 'Mai Phương',
  'Kim Ngân', 'Yến Nhi', 'Gia Hân', 'Quỳnh Như', 'Ánh Tuyết',
  'Mỹ Duyên', 'Cẩm Tú', 'Diễm My', 'Hà My', 'Thu Trang',
  'Bích Trâm', 'Kiều Oanh', 'Tuyết Mai', 'Ngọc Bích', 'Thùy Lâm',
  'Hoài Thương', 'Thanh Trúc', 'Lan Anh', 'Hương Giang', 'Ngân Hà',
  'Trúc Quỳnh', 'Khả Hân', 'Diệu Hiền', 'Thiên Kim', 'Lệ Quyên',
  'Minh Châu', 'Thanh Xuân', 'Bích Ngọc', 'Phương Thảo', 'Mỹ Tâm',
  'Ngọc Hân', 'Vân Trang', 'Hải Yến', 'Thảo Nguyên', 'Bảo Châu',
  'Tú Anh', 'Nhã Phương', 'Kỳ Duyên', 'Xuân Nghi', 'Ái Vy',
  'Tường Vy', 'Ngọc Diệp', 'Minh Nguyệt', 'Quỳnh Anh', 'Thanh Tâm',
  'Hồng Ngọc', 'Khánh Vân', 'Thúy Kiều', 'Bảo Trân', 'Lan Phương',
  'Diệu Linh', 'Mai Anh', 'Ngọc Ánh', 'Thu Hiền', 'Hương Ly',
  'Kiều Trang', 'Phương Linh', 'Thùy Linh', 'Yến Trang', 'Gia Linh',
  'Mỹ Linh', 'Ngọc Trinh', 'Thanh Thảo', 'Quỳnh Trang', 'Bích Phương',
  'Ánh Dương', 'Hoài An', 'Kim Chi', 'Thiên Nga', 'Xuân Mai',
  'Cẩm Ly', 'Đoan Trang', 'Hải Băng', 'Minh Khuê', 'Ngọc Hà',
  'Thảo My', 'Trâm Anh', 'Vân Anh', 'Tuyết Nhi', 'Khánh Ngọc',
  'Bảo Thy', 'Phương Uyên', 'Linh Đan', 'Thanh Nhàn', 'Hồng Ân',
  'Ngọc Quỳnh', 'Thu Thủy', 'Mỹ Hạnh', 'Yến Phương', 'Diễm Quỳnh',
];

export function toTitleCase(input: string): string {
  return input
    .trim()
    .split(/\s+/)
    .map((word) => {
      if (!word) return '';
      const first = word.charAt(0).toLocaleUpperCase('vi-VN');
      const rest = word.slice(1).toLocaleLowerCase('vi-VN');
      return first + rest;
    })
    .join(' ');
}

export function pickRandomNameByGender(gender: Gender, excludeNames: string[] = []): string {
  const excludeSet = new Set(excludeNames.map((n) => n.toLowerCase()));
  const pool = (gender === 'Nam' ? VIETNAMESE_MALE_NAMES : VIETNAMESE_FEMALE_NAMES).filter(
    (name) => !excludeSet.has(name.toLowerCase())
  );
  const source = pool.length > 0 ? pool : gender === 'Nam' ? VIETNAMESE_MALE_NAMES : VIETNAMESE_FEMALE_NAMES;
  return toTitleCase(source[Math.floor(Math.random() * source.length)]);
}

export function pickRandomBotProfile(
  excludeNames: string[] = [],
  excludeAvatars: string[] = []
): { name: string; gender: Gender; avatar: string } {
  const gender: Gender = Math.random() < 0.5 ? 'Nam' : 'Nữ';
  const name = pickRandomNameByGender(gender, excludeNames);
  const avatar = pickRandomAvatar(gender, excludeAvatars);
  return { name, gender, avatar };
}

export function pickRandomBots(
  count = 3,
  excludeNames: string[] = [],
  excludeAvatars: string[] = []
): Array<{ name: string; gender: Gender; avatar: string }> {
  const usedNames = [...excludeNames];
  const usedAvatars = [...excludeAvatars];
  const bots: Array<{ name: string; gender: Gender; avatar: string }> = [];

  for (let i = 0; i < count; i++) {
    const bot = pickRandomBotProfile(usedNames, usedAvatars);
    usedNames.push(bot.name);
    usedAvatars.push(bot.avatar);
    bots.push(bot);
  }
  return bots;
}
