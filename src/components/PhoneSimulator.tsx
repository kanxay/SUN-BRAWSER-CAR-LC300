import { FormEvent, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Car,
  Code2,
  EyeOff,
  Home,
  ImageOff,
  MonitorSmartphone,
  Pause,
  Play,
  Plus,
  RefreshCw,
  Search,
  Shield,
  ShieldOff,
  Star,
  Sun,
  Trash2,
  Unlock,
  Volume2,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import {
  BrowserSessionStats,
  FavoriteItem,
  PhoneScreen,
  QuotaTier,
  SampleSite,
  SunBrowserSettings,
} from '../types/browser';

interface PhoneSimulatorProps {
  screen: PhoneScreen;
  onChangeScreen: (screen: PhoneScreen) => void;
  currentUrl: string;
  currentSite: SampleSite;
  canGoBack: boolean;
  canGoForward: boolean;
  onNavigate: (url: string) => void;
  onBack: () => void;
  onForward: () => void;
  onReload: () => void;
  favorites: FavoriteItem[];
  onAddFavorite: (title: string, url: string) => void;
  onToggleFavoritePin: (id: string, target: 'phone' | 'car' | 'quick') => void;
  onDeleteFavorite: (id: string) => void;
  settings: SunBrowserSettings;
  onUpdateSettings: (patch: Partial<SunBrowserSettings>) => void;
  sessionStats: BrowserSessionStats;
  onClearSession: () => void;
  onSendToCarAudio: (site: SampleSite) => void;
}

const QUOTA_LABELS: { id: QuotaTier; label: string; desc: string }[] = [
  { id: 'normal', label: 'ปกติ', desc: 'โหลดครบเต็มรูปแบบ' },
  { id: 'balanced', label: 'สมดุล', desc: 'บีบอัดและตัดสคริปต์หนัก' },
  { id: 'ultra_text', label: 'ข้อความล้วน', desc: 'ตัดรูปทั้งหมด ประหยัดสูงสุด' },
];

export function PhoneSimulator({
  screen,
  onChangeScreen,
  currentUrl,
  currentSite,
  canGoBack,
  canGoForward,
  onNavigate,
  onBack,
  onForward,
  onReload,
  favorites,
  onAddFavorite,
  onToggleFavoritePin,
  onDeleteFavorite,
  settings,
  onUpdateSettings,
  sessionStats,
  onClearSession,
  onSendToCarAudio,
}: PhoneSimulatorProps) {
  const [urlInput, setUrlInput] = useState(currentUrl);
  const [isQuickSheetOpen, setIsQuickSheetOpen] = useState(false);
  const [favFilter, setFavFilter] = useState<'all' | 'phone' | 'car' | 'quick'>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newFavTitle, setNewFavTitle] = useState('');
  const [newFavUrl, setNewFavUrl] = useState('');
  const [toastText, setToastText] = useState<string | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState(true);

  const showToast = (msg: string) => {
    setToastText(msg);
    setTimeout(() => setToastText(null), 2200);
  };

  const handleSubmitUrl = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    const normalized = /^https?:\/\//i.test(trimmed)
      ? trimmed
      : trimmed.includes('.')
      ? `https://${trimmed}`
      : `https://briefnews.th/search?q=${encodeURIComponent(trimmed)}`;
    setUrlInput(normalized);
    onNavigate(normalized);
  };

  const handleCreateFavorite = (e: FormEvent) => {
    e.preventDefault();
    if (!newFavTitle.trim() || !newFavUrl.trim()) return;
    const normalized = /^https?:\/\//i.test(newFavUrl.trim())
      ? newFavUrl.trim()
      : `https://${newFavUrl.trim()}`;
    onAddFavorite(newFavTitle.trim(), normalized);
    setNewFavTitle('');
    setNewFavUrl('');
    setShowAddForm(false);
    showToast('เพิ่มเข้า Favorites และซิงก์ไปจอรถแล้ว');
  };

  const activeKb =
    settings.quotaTier === 'ultra_text'
      ? currentSite.ultraTextKb
      : settings.quotaTier === 'balanced'
      ? currentSite.balancedKb
      : settings.adBlockEnabled
      ? Math.round(currentSite.originalKb * 0.68)
      : currentSite.originalKb;

  const savedPercent = Math.max(
    0,
    Math.round(((currentSite.originalKb - activeKb) / currentSite.originalKb) * 100)
  );

  const isCurrentFavorited = favorites.some((f) => f.url === currentSite.url);
  const phoneFavorites = favorites.filter((f) => f.pinnedToPhone);
  const filteredFavorites = favorites.filter((f) => {
    if (favFilter === 'phone') return f.pinnedToPhone;
    if (favFilter === 'car') return f.pinnedToCar;
    if (favFilter === 'quick') return f.isQuick;
    return true;
  });

  const imagesHidden = settings.quotaTier === 'ultra_text' || settings.blockImages;

  return (
    <div className="flex flex-col items-center">
      {/* Smartphone Chassis */}
      <div className="relative flex h-[740px] w-full max-w-[392px] flex-col overflow-hidden rounded-[36px] border border-white/15 bg-[#07090F] shadow-2xl shadow-black/70">
        {/* Android Status Bar (compact) */}
        <div className="flex h-7 shrink-0 items-center justify-between px-6 pt-1 text-[11px] font-mono text-slate-300 select-none">
          <span>08:15</span>
          <div className="flex items-center gap-2">
            <span>5G</span>
            <Wifi className="h-3 w-3 text-slate-300" />
            <span>88%</span>
          </div>
        </div>

        {/* Sticky Top URL & Shield Bar (Compact ~54px) */}
        <div className="shrink-0 border-b border-white/10 bg-[#0A0E17] px-3 pb-2.5 pt-1.5">
          <form onSubmit={handleSubmitUrl} className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsQuickSheetOpen(true)}
              aria-label="สถานะบล็อกโฆษณาและ Quick Options"
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                settings.adBlockEnabled
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                  : 'border-white/10 bg-[#111622] text-slate-400'
              }`}
            >
              {settings.adBlockEnabled ? (
                <Shield className="h-4 w-4" />
              ) : (
                <ShieldOff className="h-4 w-4" />
              )}
            </button>

            <div className="relative flex flex-1 items-center">
              <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-slate-500" />
              <input
                type="text"
                value={screen === 'home' ? '' : urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onFocus={() => {
                  if (screen === 'home') setUrlInput('https://');
                }}
                placeholder="ค้นหาหรือพิมพ์ URL เว็บ..."
                className="h-11 w-full rounded-xl border border-white/10 bg-[#111622] pl-9 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500/60 focus:outline-none"
              />
            </div>

            {screen === 'page' && (
              <button
                type="button"
                onClick={() => {
                  onReload();
                  showToast('โหลดหน้าเว็บใหม่ตามตัวกรองล่าสุดแล้ว');
                }}
                aria-label="รีโหลดหน้าเว็บ"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-[#111622] text-slate-300 hover:border-amber-500/40 hover:text-amber-400"
              >
                <RefreshCw className="h-4 w-4" />
              </button>
            )}
          </form>

          {/* Unboxed clean metadata line */}
          <div className="mt-1.5 flex items-center justify-between px-1 text-[11px] text-slate-400">
            <div className="flex items-center gap-1.5 truncate">
              <span className={settings.adBlockEnabled ? 'text-emerald-400 font-medium' : 'text-slate-500'}>
                {settings.adBlockEnabled ? 'Shield เปิดใช้งาน' : 'Shield ปิด'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-amber-400">
                {settings.quotaTier === 'ultra_text'
                  ? 'โหมดข้อความล้วน'
                  : settings.quotaTier === 'balanced'
                  ? 'ประหยัดเน็ตสมดุล'
                  : 'โหมดปกติ'}
              </span>
            </div>
            <span className="font-mono text-emerald-400 shrink-0">
              ประหยัด {savedPercent}%
            </span>
          </div>
        </div>

        {/* Main Scrollable Viewport */}
        <div className="relative flex-1 overflow-y-auto sun-scroll px-4 py-4">
          {screen === 'home' && (
            <div className="space-y-6">
              {/* Brand Hero inside Home Tab */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500 text-slate-950">
                    <Sun className="h-5 w-5 stroke-[2.5]" />
                  </span>
                  <div>
                    <h2 className="font-display text-lg font-bold leading-tight text-slate-100">
                      Sun Browser
                    </h2>
                    <p className="text-[11px] text-slate-400">
                      ส่วนตัว · บล็อกโฆษณา · รองรับ Android Auto
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsQuickSheetOpen(true)}
                  className="min-h-[40px] rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 text-xs font-medium text-amber-300 hover:bg-amber-500/20"
                >
                  Quick Menu
                </button>
              </div>

              {/* Speed Dial Favorites Grid */}
              <section aria-label="เว็บไซต์โปรด">
                <div className="mb-3 flex items-center justify-between">
                  <h3 className="font-display text-sm font-semibold text-slate-200">
                    Favorite ปักหมุดด่วน
                  </h3>
                  <button
                    type="button"
                    onClick={() => onChangeScreen('favorites')}
                    className="text-xs font-medium text-amber-400 hover:text-amber-300 min-h-[36px] px-1"
                  >
                    จัดการทั้งหมด
                  </button>
                </div>

                {phoneFavorites.length === 0 ? (
                  <div className="rounded-2xl border border-white/10 bg-[#111622] p-5 text-center">
                    <p className="text-xs text-slate-400">ยังไม่มีเว็บที่ปักหมุดบนหน้าแรก</p>
                    <button
                      type="button"
                      onClick={() => onChangeScreen('favorites')}
                      className="mt-3 rounded-lg bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950"
                    >
                      เลือกจาก Favorites
                    </button>
                  </div>
                ) : (
                  <div
                    className={`grid gap-3 ${
                      phoneFavorites.length <= 2 ? 'grid-cols-2' : 'grid-cols-4 gap-2.5'
                    }`}
                  >
                    {phoneFavorites.slice(0, 8).map((fav) => (
                      <button
                        key={fav.id}
                        type="button"
                        onClick={() => {
                          setUrlInput(fav.url);
                          onNavigate(fav.url);
                        }}
                        className={`group flex items-center gap-3 rounded-2xl border border-white/10 bg-[#111622] transition-colors hover:border-amber-500/40 hover:bg-[#161C2B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 ${
                          phoneFavorites.length <= 2
                            ? 'min-h-[72px] px-3.5 py-3 text-left'
                            : 'flex-col gap-1.5 p-2 text-center'
                        }`}
                      >
                        <span
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold text-slate-950 transition-transform group-active:scale-95"
                          style={{ backgroundColor: fav.accentHex }}
                        >
                          {fav.monogram}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-semibold text-slate-100">
                            {fav.title}
                          </div>
                          {phoneFavorites.length <= 2 && (
                            <div className="truncate text-[11px] text-slate-400">
                              {fav.subtitle}
                            </div>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </section>

              {/* Quick Access Row */}
              <section aria-label="เมนูลัด Quick Access">
                <h3 className="mb-2.5 font-display text-sm font-semibold text-slate-200">
                  Quick Option ลัดทันใจ
                </h3>
                <div className="grid grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({
                        quotaTier:
                          settings.quotaTier === 'ultra_text' ? 'balanced' : 'ultra_text',
                      })
                    }
                    className={`flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-xl border p-2 text-[11px] font-medium transition-colors ${
                      settings.quotaTier === 'ultra_text'
                        ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                        : 'border-white/10 bg-[#111622] text-slate-300 hover:border-white/20'
                    }`}
                  >
                    <ImageOff className="h-4 w-4" />
                    <span className="truncate w-full text-center">ตัดรูปภาพ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ adBlockEnabled: !settings.adBlockEnabled })
                    }
                    className={`flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-xl border p-2 text-[11px] font-medium transition-colors ${
                      settings.adBlockEnabled
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                        : 'border-white/10 bg-[#111622] text-slate-400'
                    }`}
                  >
                    <Shield className="h-4 w-4" />
                    <span className="truncate w-full text-center">บล็อกโฆษณา</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onChangeScreen('favorites')}
                    className="flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#111622] p-2 text-[11px] font-medium text-slate-300 hover:border-white/20"
                  >
                    <Bookmark className="h-4 w-4 text-amber-400" />
                    <span className="truncate w-full text-center">เว็บโปรด</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onSendToCarAudio(currentSite);
                      showToast('ซิงก์หน้าปัจจุบันไปยัง Android Auto แล้ว');
                    }}
                    className="flex min-h-[68px] flex-col items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-[#111622] p-2 text-[11px] font-medium text-slate-300 hover:border-amber-500/40"
                  >
                    <Car className="h-4 w-4 text-amber-400" />
                    <span className="truncate w-full text-center">ส่งขึ้นรถ</span>
                  </button>
                </div>
              </section>

              {/* Session Savings Summary (Single flat surface, hairline divider) */}
              <section className="rounded-2xl border border-white/10 bg-[#111622] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-400">
                    สถิติการประหยัดโควต้าวันนี้
                  </span>
                  <span className="font-mono text-xs text-emerald-400">
                    {sessionStats.pagesLoaded} หน้าเว็บ
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-3 divide-x divide-white/10 text-center">
                  <div className="pr-2">
                    <div className="font-mono text-lg font-semibold text-amber-400">
                      {sessionStats.totalDataSavedMb.toFixed(1)} MB
                    </div>
                    <div className="text-[11px] text-slate-400">ประหยัดเน็ต</div>
                  </div>
                  <div className="px-2">
                    <div className="font-mono text-lg font-semibold text-emerald-400">
                      {sessionStats.totalAdsBlocked}
                    </div>
                    <div className="text-[11px] text-slate-400">โฆษณาที่บล็อก</div>
                  </div>
                  <div className="pl-2">
                    <div className="font-mono text-lg font-semibold text-slate-100">
                      {sessionStats.totalTrackersBlocked}
                    </div>
                    <div className="text-[11px] text-slate-400">ตัวติดตาม</div>
                  </div>
                </div>
              </section>
            </div>
          )}

          {screen === 'page' && (
            <article className="space-y-4">
              {/* Page Top Action Bar */}
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <span>{currentSite.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{currentSite.publishedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono text-emerald-400">{activeKb} KB</span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      if (isCurrentFavorited) {
                        const item = favorites.find((f) => f.url === currentSite.url);
                        if (item) onToggleFavoritePin(item.id, 'car');
                        showToast('อัปเดตการปักหมุดบนรถแล้ว');
                      } else {
                        onAddFavorite(currentSite.domain, currentSite.url);
                        showToast('บันทึกเว็บลง Favorites แล้ว');
                      }
                    }}
                    className="flex h-9 items-center gap-1 rounded-lg border border-white/10 bg-[#111622] px-2.5 text-[11px] font-medium text-amber-300 hover:border-amber-500/40"
                  >
                    <Star className={`h-3.5 w-3.5 ${isCurrentFavorited ? 'fill-amber-400' : ''}`} />
                    <span>{isCurrentFavorited ? 'โปรดแล้ว' : 'บันทึก'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onSendToCarAudio(currentSite);
                      showToast('ส่งบทความไปอ่านบน Android Auto แล้ว');
                    }}
                    className="flex h-9 items-center gap-1 rounded-lg border border-white/10 bg-[#111622] px-2.5 text-[11px] font-medium text-slate-200 hover:border-amber-500/40"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-amber-400" />
                    <span>ฟังในรถ</span>
                  </button>
                </div>
              </div>

              {/* Ad Banner Simulation: Visible ONLY when Ad-Block is OFF */}
              {!settings.adBlockEnabled ? (
                <div className="rounded-xl border border-rose-500/30 bg-rose-950/30 p-3">
                  <div className="flex items-center justify-between text-[10px] font-mono text-rose-300">
                    <span>{currentSite.adSponsorName}</span>
                    <span>AD · 480 KB</span>
                  </div>
                  <p className="mt-1 text-xs font-medium text-rose-100">
                    {currentSite.adBannerText}
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2 text-[11px] text-emerald-400">
                  <span>
                    Sun Shield บล็อกโฆษณา {currentSite.adsCount} รายการ และตัวติดตาม{' '}
                    {currentSite.trackersCount} รายการ
                  </span>
                </div>
              )}

              {/* YouTube / Video Web Player inside Phone Browser */}
              {currentSite.isVideoPortal && (
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#0A0E17]">
                  <div className="relative flex h-40 flex-col justify-between bg-gradient-to-br from-[#1B1F2E] via-[#0F1420] to-[#07090F] p-3">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-mono text-amber-300">
                        {settings.quotaTier === 'ultra_text'
                          ? 'AUDIO STREAM ONLY'
                          : settings.quotaTier === 'balanced'
                          ? '360p SAVER'
                          : '1080p HD'}
                      </span>
                      <span className="font-mono text-emerald-400">
                        {settings.adBlockEnabled ? 'ไร้โฆษณา' : 'มีโฆษณาคั่น'}
                      </span>
                    </div>

                    <div className="flex items-center justify-center">
                      <button
                        type="button"
                        onClick={() => setIsVideoPlaying((p) => !p)}
                        aria-label={isVideoPlaying ? 'หยุดวิดีโอ' : 'เล่นวิดีโอ'}
                        className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-500 text-slate-950 transition-transform active:scale-95"
                      >
                        {isVideoPlaying ? (
                          <Pause className="h-5 w-5 fill-slate-950" />
                        ) : (
                          <Play className="h-5 w-5 fill-slate-950 ml-0.5" />
                        )}
                      </button>
                    </div>

                    <div className="space-y-1">
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                        <div className="h-full w-2/5 rounded-full bg-amber-500" />
                      </div>
                      <div className="flex items-center justify-between font-mono text-[10px] text-slate-300">
                        <span>{isVideoPlaying ? 'กำลังเล่น' : 'พักวิดีโอ'}</span>
                        <span>05:42 / {currentSite.videoDuration ?? '14:28'}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between border-t border-white/10 px-3 py-2 text-[11px] text-slate-400">
                    <span>ช่อง: {currentSite.channelName ?? 'YouTube Channel'}</span>
                    <button
                      type="button"
                      onClick={() => {
                        onSendToCarAudio(currentSite);
                        showToast('เปิด YouTube บนจอ Android Auto แล้ว');
                      }}
                      className="font-medium text-amber-400 hover:text-amber-300"
                    >
                      ฉายขึ้นจอรถ &gt;
                    </button>
                  </div>
                </div>
              )}

              {/* Article Headline */}
              <h1
                className={`font-display font-bold leading-snug text-slate-100 ${
                  settings.readerMode ? 'text-xl' : 'text-lg'
                }`}
                style={{ textWrap: 'balance' }}
              >
                {currentSite.title}
              </h1>

              {/* Content Blocks reacting to Quota Tier & Block Images */}
              <div className="space-y-4">
                {currentSite.blocks.map((block, index) => (
                  <div key={index} className="space-y-2.5">
                    <h2 className="font-display text-sm font-semibold text-amber-300">
                      {block.heading}
                    </h2>

                    {block.imageLabel && (
                      <>
                        {imagesHidden ? (
                          <div className="flex items-center justify-between rounded-xl border border-dashed border-amber-500/30 bg-[#111622] px-3 py-2.5 text-[11px] text-slate-400">
                            <span className="truncate pr-2">
                              ตัดรูปภาพ: {block.imageLabel}
                            </span>
                            <span className="font-mono text-emerald-400 shrink-0">
                              -{block.imageSavedKb ?? 450} KB
                            </span>
                          </div>
                        ) : (
                          <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111622]">
                            {/* Crisp SVG technical editorial graphic instead of external URLs */}
                            <div
                              className={`flex items-center justify-center bg-gradient-to-br from-[#161C2B] to-[#0B0F1A] ${
                                settings.quotaTier === 'balanced' ? 'h-24' : 'h-32'
                              }`}
                            >
                              <svg
                                viewBox="0 0 280 90"
                                className="h-full w-full p-3"
                                aria-hidden="true"
                              >
                                <rect
                                  x="10"
                                  y="12"
                                  width="76"
                                  height="66"
                                  rx="8"
                                  fill="rgba(245,158,11,0.12)"
                                  stroke="rgba(245,158,11,0.45)"
                                  strokeWidth="1.2"
                                />
                                <circle cx="48" cy="45" r="14" fill="#F59E0B" opacity="0.85" />
                                <path
                                  d="M96 45 L134 45"
                                  stroke="#10B981"
                                  strokeWidth="2"
                                  strokeDasharray="4 3"
                                />
                                <rect
                                  x="144"
                                  y="18"
                                  width="126"
                                  height="54"
                                  rx="8"
                                  fill="rgba(16,185,129,0.08)"
                                  stroke="rgba(16,185,129,0.35)"
                                  strokeWidth="1.2"
                                />
                                <line
                                  x1="158"
                                  y1="35"
                                  x2="245"
                                  y2="35"
                                  stroke="#94A3B8"
                                  strokeWidth="3"
                                  strokeLinecap="round"
                                />
                                <line
                                  x1="158"
                                  y1="49"
                                  x2="225"
                                  y2="49"
                                  stroke="#64748B"
                                  strokeWidth="2.5"
                                  strokeLinecap="round"
                                />
                              </svg>
                            </div>
                            <div className="flex items-center justify-between border-t border-white/10 px-3 py-1.5 text-[11px] text-slate-400">
                              <span className="truncate">{block.imageLabel}</span>
                              <span className="font-mono text-slate-500 shrink-0">
                                {settings.quotaTier === 'balanced' ? 'บีบอัด 70%' : 'ภาพเต็ม'}
                              </span>
                            </div>
                          </div>
                        )}
                      </>
                    )}

                    <p
                      className={`leading-relaxed text-slate-300 ${
                        settings.readerMode ? 'text-[14px]' : 'text-[13px]'
                      }`}
                    >
                      {block.body}
                    </p>
                  </div>
                ))}
              </div>
            </article>
          )}

          {screen === 'favorites' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-slate-100">Favorites</h2>
                <button
                  type="button"
                  onClick={() => setShowAddForm((prev) => !prev)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-amber-500 px-3 text-xs font-semibold text-slate-950 hover:bg-amber-400"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>เพิ่มเว็บ</span>
                </button>
              </div>

              {showAddForm && (
                <form
                  onSubmit={handleCreateFavorite}
                  className="space-y-2.5 rounded-xl border border-amber-500/30 bg-[#111622] p-3"
                >
                  <input
                    type="text"
                    value={newFavTitle}
                    onChange={(e) => setNewFavTitle(e.target.value)}
                    placeholder="ชื่อเว็บไซต์ (เช่น ข่าวไอที)"
                    className="h-10 w-full rounded-lg border border-white/10 bg-[#07090F] px-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                  />
                  <input
                    type="text"
                    value={newFavUrl}
                    onChange={(e) => setNewFavUrl(e.target.value)}
                    placeholder="URL (เช่น https://news.th)"
                    className="h-10 w-full rounded-lg border border-white/10 bg-[#07090F] px-3 font-mono text-xs text-slate-100 placeholder:text-slate-500 focus:border-amber-500 focus:outline-none"
                  />
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="min-h-[36px] rounded-lg px-3 text-xs text-slate-400 hover:text-slate-200"
                    >
                      ยกเลิก
                    </button>
                    <button
                      type="submit"
                      className="min-h-[36px] rounded-lg bg-amber-500 px-3.5 text-xs font-semibold text-slate-950"
                    >
                      บันทึก
                    </button>
                  </div>
                </form>
              )}

              {/* Segmented Filter Tabs */}
              <div className="grid grid-cols-4 gap-1 rounded-xl bg-[#111622] p-1">
                {(
                  [
                    { id: 'all', label: 'ทั้งหมด' },
                    { id: 'phone', label: 'มือถือ' },
                    { id: 'car', label: 'จอรถ' },
                    { id: 'quick', label: 'Quick' },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setFavFilter(tab.id)}
                    className={`min-h-[36px] rounded-lg text-xs font-medium transition-colors ${
                      favFilter === tab.id
                        ? 'bg-amber-500 text-slate-950'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Favorites List */}
              {filteredFavorites.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-[#111622] p-6 text-center text-xs text-slate-400">
                  ไม่พบเว็บไซต์ในหมวดที่เลือก
                </div>
              ) : (
                <div className="divide-y divide-white/10 border-y border-white/10">
                  {filteredFavorites.map((fav) => (
                    <div
                      key={fav.id}
                      className="flex items-center justify-between gap-2 py-2.5"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setUrlInput(fav.url);
                          onNavigate(fav.url);
                        }}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <span
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl font-display text-xs font-bold text-slate-950"
                          style={{ backgroundColor: fav.accentHex }}
                        >
                          {fav.monogram}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate text-sm font-medium text-slate-100">
                            {fav.title}
                          </div>
                          <div className="truncate font-mono text-[11px] text-slate-400">
                            {fav.url.replace(/^https?:\/\//, '')}
                          </div>
                        </div>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            onToggleFavoritePin(fav.id, 'phone');
                            showToast('อัปเดตหน้าหลักมือถือแล้ว');
                          }}
                          title="ปักหมุดหน้าจอมือถือ"
                          aria-label="ปักหมุดหน้าจอมือถือ"
                          className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                            fav.pinnedToPhone
                              ? 'border-amber-500/40 bg-amber-500/15 text-amber-400'
                              : 'border-white/10 text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          <Star className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onToggleFavoritePin(fav.id, 'car');
                            showToast('อัปเดตการแสดงผลบน Android Auto แล้ว');
                          }}
                          title="ปักหมุดบนจอรถ Android Auto"
                          aria-label="ปักหมุดบนจอรถ Android Auto"
                          className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors ${
                            fav.pinnedToCar
                              ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                              : 'border-white/10 text-slate-500 hover:text-slate-300'
                          }`}
                        >
                          <Car className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteFavorite(fav.id)}
                          title="ลบ"
                          aria-label="ลบเว็บไซต์นี้"
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-500/10 hover:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Transient Toast inside Phone */}
        {toastText && (
          <div className="pointer-events-none absolute bottom-20 left-4 right-4 z-30 flex justify-center">
            <div className="rounded-xl border border-amber-500/30 bg-[#161C2B] px-3.5 py-2 text-center text-xs font-medium text-amber-200 shadow-lg">
              {toastText}
            </div>
          </div>
        )}

        {/* Slide-Up Quick Options Bottom Sheet */}
        {isQuickSheetOpen && (
          <div className="absolute inset-0 z-40 flex flex-col justify-end bg-black/60 backdrop-blur-[2px]">
            <button
              type="button"
              aria-label="ปิด Quick Options"
              onClick={() => setIsQuickSheetOpen(false)}
              className="flex-1 cursor-default"
            />
            <div className="rounded-t-3xl border-t border-white/15 bg-[#111622] px-4 pb-5 pt-2.5 shadow-2xl">
              <div className="mx-auto mb-3 h-1 w-10 rounded-full bg-slate-600" />
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h3 className="font-display text-base font-bold text-slate-100">
                    Quick Options
                  </h3>
                  <p className="text-[11px] text-slate-400">
                    ควบคุมการบล็อกโฆษณาและโหมดประหยัดโควต้า
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsQuickSheetOpen(false)}
                  aria-label="ปิดหน้าต่าง"
                  className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-white/5 hover:text-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              {/* 3-Tier Quota Saver Mode Segmented Control */}
              <div className="mb-3">
                <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-300">
                  <span>หมวดประหยัดโควต้า (Quota Saver)</span>
                  <span className="font-mono text-[11px] text-amber-400">
                    {QUOTA_LABELS.find((q) => q.id === settings.quotaTier)?.desc}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1 rounded-xl bg-[#07090F] p-1">
                  {QUOTA_LABELS.map((tier) => {
                    const active = settings.quotaTier === tier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => onUpdateSettings({ quotaTier: tier.id })}
                        className={`min-h-[40px] rounded-lg px-2 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-amber-500 text-slate-950'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {tier.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Quick Toggle Switches */}
              <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#0A0E17] px-3">
                <ToggleRow
                  icon={<Shield className="h-4 w-4 text-emerald-400" />}
                  label="บล็อกโฆษณาและตัวติดตาม"
                  sublabel={`บล็อกแล้ว ${sessionStats.totalAdsBlocked} โฆษณา`}
                  checked={settings.adBlockEnabled}
                  accent="emerald"
                  onToggle={() =>
                    onUpdateSettings({ adBlockEnabled: !settings.adBlockEnabled })
                  }
                />
                <ToggleRow
                  icon={<ImageOff className="h-4 w-4 text-amber-400" />}
                  label="ปิดโหลดรูปภาพ (Block Images)"
                  sublabel="ประหยัดเน็ตเพิ่มทันทีบน 4G/5G"
                  checked={settings.blockImages || settings.quotaTier === 'ultra_text'}
                  accent="amber"
                  onToggle={() =>
                    onUpdateSettings({ blockImages: !settings.blockImages })
                  }
                />
                <ToggleRow
                  icon={<Code2 className="h-4 w-4 text-sky-400" />}
                  label="JavaScript"
                  sublabel={settings.javascriptEnabled ? 'เปิดใช้งานปกติ' : 'ปิดเพื่อลดสคริปต์หนัก'}
                  checked={settings.javascriptEnabled}
                  accent="amber"
                  onToggle={() =>
                    onUpdateSettings({ javascriptEnabled: !settings.javascriptEnabled })
                  }
                />
                <ToggleRow
                  icon={<BookOpen className="h-4 w-4 text-amber-400" />}
                  label="โหมดอ่านข้อความสบายตา"
                  sublabel="ขยายตัวอักษรและตัดส่วนเกิน"
                  checked={settings.readerMode}
                  accent="amber"
                  onToggle={() =>
                    onUpdateSettings({ readerMode: !settings.readerMode })
                  }
                />
                <ToggleRow
                  icon={<MonitorSmartphone className="h-4 w-4 text-slate-300" />}
                  label="แสดงผลแบบเดสก์ท็อป"
                  sublabel="สลับ User-Agent"
                  checked={settings.desktopUserAgent}
                  accent="amber"
                  onToggle={() =>
                    onUpdateSettings({ desktopUserAgent: !settings.desktopUserAgent })
                  }
                />
                <ToggleRow
                  icon={<Unlock className="h-4 w-4 text-amber-400" />}
                  label="เปิดอิสระ Android Auto ขณะขับ"
                  sublabel="อนุญาตเปิด YouTube และเว็บในเกียร์ D"
                  checked={settings.bypassDrivingLock}
                  accent="amber"
                  onToggle={() =>
                    onUpdateSettings({ bypassDrivingLock: !settings.bypassDrivingLock })
                  }
                />
              </div>

              {/* Clear Session Action */}
              <button
                type="button"
                onClick={() => {
                  onClearSession();
                  setIsQuickSheetOpen(false);
                  showToast('ล้างแคชและตัวนับเซสชันแล้ว');
                }}
                className="mt-3 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#07090F] text-xs font-medium text-slate-300 hover:border-rose-500/40 hover:text-rose-300"
              >
                <EyeOff className="h-3.5 w-3.5" />
                <span>ล้างแคชและข้อมูลท่องเว็บ</span>
              </button>
            </div>
          </div>
        )}

        {/* Ergonomic Bottom Thumb Navigation Bar (1-handed reach, ~58px) */}
        <nav
          aria-label="แถบควบคุมมือเดียว"
          className="grid h-[60px] shrink-0 grid-cols-5 items-center border-t border-white/10 bg-[#0A0E17] px-2"
        >
          <button
            type="button"
            disabled={!canGoBack}
            onClick={onBack}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-lg text-[10px] font-medium transition-colors ${
              canGoBack
                ? 'text-slate-200 hover:text-amber-400'
                : 'text-slate-600 cursor-not-allowed'
            }`}
          >
            <ArrowLeft className="h-4 w-4" />
            <span>ย้อนกลับ</span>
          </button>

          <button
            type="button"
            disabled={!canGoForward}
            onClick={onForward}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-lg text-[10px] font-medium transition-colors ${
              canGoForward
                ? 'text-slate-200 hover:text-amber-400'
                : 'text-slate-600 cursor-not-allowed'
            }`}
          >
            <ArrowRight className="h-4 w-4" />
            <span>ถัดไป</span>
          </button>

          <button
            type="button"
            onClick={() => setIsQuickSheetOpen(true)}
            className="flex min-h-[46px] flex-col items-center justify-center gap-0.5 rounded-xl bg-amber-500 text-[10px] font-bold text-slate-950 transition-transform active:scale-95"
          >
            <Zap className="h-4 w-4 fill-slate-950" />
            <span>Quick</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeScreen('favorites')}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-lg text-[10px] font-medium transition-colors ${
              screen === 'favorites'
                ? 'text-amber-400'
                : 'text-slate-300 hover:text-amber-300'
            }`}
          >
            <Star className={`h-4 w-4 ${screen === 'favorites' ? 'fill-amber-400' : ''}`} />
            <span>Favorite</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeScreen('home')}
            className={`flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-lg text-[10px] font-medium transition-colors ${
              screen === 'home'
                ? 'text-amber-400'
                : 'text-slate-300 hover:text-amber-300'
            }`}
          >
            <Home className="h-4 w-4" />
            <span>หน้าแรก</span>
          </button>
        </nav>
      </div>
    </div>
  );
}

interface ToggleRowProps {
  icon: React.ReactNode;
  label: string;
  sublabel: string;
  checked: boolean;
  accent: 'amber' | 'emerald';
  onToggle: () => void;
}

function ToggleRow({
  icon,
  label,
  sublabel,
  checked,
  accent,
  onToggle,
}: ToggleRowProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className="flex min-h-[50px] w-full items-center justify-between gap-3 py-2 text-left"
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span className="shrink-0">{icon}</span>
        <div className="min-w-0">
          <div className="truncate text-xs font-medium text-slate-100">{label}</div>
          <div className="truncate text-[11px] text-slate-400">{sublabel}</div>
        </div>
      </div>
      <span
        className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
          checked
            ? accent === 'emerald'
              ? 'bg-emerald-500'
              : 'bg-amber-500'
            : 'bg-slate-700'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-slate-950 transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </span>
    </button>
  );
}
