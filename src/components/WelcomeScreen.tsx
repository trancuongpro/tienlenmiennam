import React, { useState } from 'react';
import { Dices, Play, Sparkles, UserCheck } from 'lucide-react';
import { Gender } from '../types/game';
import { getAvatarCatalogByGender, pickRandomAvatar } from '../data/avatarCatalog';
import {
  AVATAR_ASSETS,
  pickRandomNameByGender,
  toTitleCase,
  VIETNAMESE_FEMALE_NAMES,
  VIETNAMESE_MALE_NAMES,
} from '../data/botNames';

interface WelcomeScreenProps {
  initialName: string;
  initialGender: Gender;
  onStart: (name: string, gender: Gender, avatar: string) => void;
}

const ALL_PRESET_NAMES = new Set([
  'Cao Thủ Miền Nam',
  ...VIETNAMESE_MALE_NAMES,
  ...VIETNAMESE_FEMALE_NAMES,
]);

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  initialName,
  initialGender,
  onStart,
}) => {
  const [gender, setGender] = useState<Gender>(initialGender || 'Nam');
  const [name, setName] = useState(
    initialName || pickRandomNameByGender(initialGender || 'Nam')
  );
  const [selectedAvatar, setSelectedAvatar] = useState<string>(
    () => getAvatarCatalogByGender(initialGender || 'Nam')[0].url
  );
  const [errorMsg, setErrorMsg] = useState('');

  const genderAvatarCatalog = getAvatarCatalogByGender(gender);
  const selectedEntry =
    genderAvatarCatalog.find((item) => item.url === selectedAvatar) || genderAvatarCatalog[0];

  const handleGenderChange = (nextGender: Gender) => {
    if (nextGender === gender) return;
    setGender(nextGender);
    // Switch avatar to matching gender list
    setSelectedAvatar(pickRandomAvatar(nextGender));
    // If current name was a preset/random name, pick a random name for the new gender too
    if (ALL_PRESET_NAMES.has(toTitleCase(name)) || !name.trim()) {
      setName(pickRandomNameByGender(nextGender));
    }
  };

  const handleRandomName = () => {
    setName(pickRandomNameByGender(gender, [name]));
    setErrorMsg('');
  };

  const handleRandomAvatar = () => {
    setSelectedAvatar(pickRandomAvatar(gender, [selectedAvatar]));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = toTitleCase(name);
    if (!cleaned) {
      setErrorMsg('Vui Lòng Nhập Tên Người Chơi Trước Khi Vào Bàn');
      return;
    }
    setErrorMsg('');
    onStart(cleaned, gender, selectedAvatar);
  };

  return (
    <div
      className="relative w-full h-full flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      style={{
        backgroundImage: `radial-gradient(circle at 50% 35%, rgba(16, 185, 129, 0.24) 0%, rgba(4, 24, 17, 0.92) 70%), url(${AVATAR_ASSETS.tableBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Ambient Decorative Cards In Background Corners */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden opacity-20">
        <div className="absolute -left-8 top-8 w-28 h-40 rounded-xl bg-teal-600 border-2 border-amber-300/60 -rotate-12 shadow-2xl" />
        <div className="absolute -right-8 bottom-8 w-28 h-40 rounded-xl bg-teal-600 border-2 border-amber-300/60 rotate-12 shadow-2xl" />
      </div>

      {/* Main 3D Welcome Panel */}
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-2xl panel-3d rounded-3xl border-2 border-amber-400/50 p-4 sm:p-6 text-center my-auto"
      >
        <div className="mx-auto mb-2 inline-flex items-center gap-2 rounded-xl bg-amber-500/15 border border-amber-400/40 px-3.5 py-1 text-amber-300 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span>Sòng Bài Truyền Thống 3D Ngoại Tuyến</span>
        </div>

        <h1
          className="text-xl sm:text-3xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-amber-100 via-amber-300 to-amber-500 drop-shadow-[0_3px_10px_rgba(245,158,11,0.35)]"
          style={{ textWrap: 'balance' }}
        >
          Chào Mừng Đến Với Tiến Lên Miền Nam
        </h1>

        <p className="mt-1 text-xs text-emerald-100/80 font-medium">
          Mỗi Người Khởi Đầu Với $1,000 USD · Kho 100 Tên &amp; 50 Hình Đa Phong Cách
        </p>

        {/* Player Name Input + Randomize Name From 100 Gender Names */}
        <div className="mt-4 text-left">
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="player-name-input"
              className="text-xs sm:text-sm font-bold text-amber-200"
            >
              Tên Người Chơi ({gender})
            </label>
            <button
              type="button"
              onClick={handleRandomName}
              className="btn-3d-blue px-2.5 py-1 rounded-lg inline-flex items-center gap-1.5 text-white font-bold text-[11px] cursor-pointer whitespace-nowrap"
            >
              <Dices className="w-3.5 h-3.5 shrink-0" />
              <span>Tên Ngẫu Nhiên ({gender})</span>
            </button>
          </div>
          <input
            id="player-name-input"
            type="text"
            maxLength={22}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder="Nhập Tên Của Bạn..."
            className="w-full rounded-xl bg-black/50 border-2 border-emerald-500/45 focus:border-amber-400 px-3.5 py-2.5 text-sm sm:text-base font-bold text-white placeholder:text-emerald-200/40 outline-none shadow-[inset_0_3px_8px_rgba(0,0,0,0.6)] transition-colors"
          />
          {errorMsg && (
            <p className="mt-1 text-xs font-semibold text-rose-300">{errorMsg}</p>
          )}
        </div>

        {/* 3D Gender Selection Cards */}
        <div className="mt-3.5 text-left">
          <span className="block text-xs sm:text-sm font-bold text-amber-200 mb-1.5">
            Chọn Giới Tính Nhân Vật
          </span>
          <div className="grid grid-cols-2 gap-3">
            {/* Male Option */}
            <button
              type="button"
              onClick={() => handleGenderChange('Nam')}
              className={`group relative flex items-center gap-2.5 rounded-2xl p-2 border-2 transition-all duration-150 cursor-pointer ${
                gender === 'Nam'
                  ? 'bg-gradient-to-b from-sky-900/80 to-slate-900/90 border-amber-400 shadow-[0_0_18px_rgba(251,191,36,0.35)] -translate-y-0.5'
                  : 'bg-black/40 border-emerald-700/50 hover:border-emerald-400/60'
              }`}
            >
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl overflow-hidden border-2 border-amber-300/60 shrink-0 bg-emerald-950">
                <img
                  src={gender === 'Nam' ? selectedAvatar : AVATAR_ASSETS.maleLuxuryElder}
                  alt="Nhân Vật Nam 3D"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="text-left min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm sm:text-base font-extrabold text-white">Nam</span>
                  {gender === 'Nam' && (
                    <UserCheck className="w-4 h-4 text-amber-400 shrink-0" />
                  )}
                </div>
                <span className="block text-[11px] text-sky-200/80 font-medium truncate">
                  100 Tên · 50 Hình Nam
                </span>
              </div>
            </button>

            {/* Female Option */}
            <button
              type="button"
              onClick={() => handleGenderChange('Nữ')}
              className={`group relative flex items-center gap-2.5 rounded-2xl p-2 border-2 transition-all duration-150 cursor-pointer ${
                gender === 'Nữ'
                  ? 'bg-gradient-to-b from-rose-900/80 to-slate-900/90 border-amber-400 shadow-[0_0_18px_rgba(251,191,36,0.35)] -translate-y-0.5'
                  : 'bg-black/40 border-emerald-700/50 hover:border-emerald-400/60'
              }`}
            >
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl overflow-hidden border-2 border-amber-300/60 shrink-0 bg-emerald-950">
                <img
                  src={gender === 'Nữ' ? selectedAvatar : AVATAR_ASSETS.femaleElegantWinter}
                  alt="Nhân Vật Nữ 3D"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="text-left min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-sm sm:text-base font-extrabold text-white">Nữ</span>
                  {gender === 'Nữ' && (
                    <UserCheck className="w-4 h-4 text-amber-400 shrink-0" />
                  )}
                </div>
                <span className="block text-[11px] text-rose-200/80 font-medium truncate">
                  100 Tên · 50 Hình Nữ
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* 50 Avatars Selector Strip For Selected Gender */}
        <div className="mt-3.5 text-left">
          <div className="flex items-center justify-between mb-1.5 gap-2">
            <span className="text-xs sm:text-sm font-bold text-amber-200 truncate">
              Hình Đại Diện ({genderAvatarCatalog.length} Hình {gender}) · Phong Cách: {selectedEntry.styleLabel}
            </span>
            <button
              type="button"
              onClick={handleRandomAvatar}
              className="btn-3d-emerald px-2.5 py-1 rounded-lg inline-flex items-center gap-1 text-slate-950 font-extrabold text-[11px] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Dices className="w-3.5 h-3.5 shrink-0" />
              <span>Hình Ngẫu Nhiên</span>
            </button>
          </div>

          <div className="grid grid-cols-10 gap-1.5 max-h-[124px] overflow-y-auto p-2 rounded-2xl bg-black/45 border border-emerald-500/35">
            {genderAvatarCatalog.map((entry, index) => {
              const isSelected = selectedAvatar === entry.url;
              return (
                <button
                  key={`${gender}-${index}`}
                  type="button"
                  onClick={() => setSelectedAvatar(entry.url)}
                  title={`${entry.styleLabel} · Nhân Vật ${gender} Số ${index + 1}`}
                  className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-transform cursor-pointer ${
                    isSelected
                      ? 'border-amber-400 scale-105 ring-2 ring-amber-400/70 z-10'
                      : 'border-emerald-700/50 hover:border-amber-200/80'
                  }`}
                >
                  <img
                    src={entry.url}
                    alt={`${entry.styleLabel} ${gender} ${index + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        </div>

        {/* Start Button */}
        <div className="mt-4">
          <button
            type="submit"
            className="btn-3d-gold w-full sm:w-auto min-w-[220px] px-9 py-3 rounded-2xl inline-flex items-center justify-center gap-2 text-slate-950 font-extrabold text-base sm:text-lg tracking-wide cursor-pointer whitespace-nowrap"
          >
            <Play className="w-5 h-5 fill-slate-950 shrink-0" />
            <span>Bắt Đầu</span>
          </button>
        </div>
      </form>
    </div>
  );
};
