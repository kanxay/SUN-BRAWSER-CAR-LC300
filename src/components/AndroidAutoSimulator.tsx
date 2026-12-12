import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Car,
  Compass,
  Grid,
  Headphones,
  ImageOff,
  Lock,
  Maximize2,
  Mic,
  Music,
  Pause,
  Phone,
  Play,
  Shield,
  ShieldOff,
  Star,
  Sun,
  Unlock,
  Volume2,
  Wifi,
  Zap,
} from 'lucide-react';
import {
  CarGear,
  CarScreen,
  FavoriteItem,
  QuotaTier,
  SampleSite,
  SunBrowserSettings,
} from '../types/browser';

interface AndroidAutoSimulatorProps {
  carScreen: CarScreen;
  onChangeCarScreen: (screen: CarScreen) => void;
  currentSite: SampleSite;
  onNavigateFromCar: (url: string) => void;
  favorites: FavoriteItem[];
  settings: SunBrowserSettings;
  onUpdateSettings: (patch: Partial<SunBrowserSettings>) => void;
  onOpenSetupGuide: () => void;
}

export function AndroidAutoSimulator({
  carScreen,
  onChangeCarScreen,
  currentSite,
  onNavigateFromCar,
  favorites,
  settings,
  onUpdateSettings,
  onOpenSetupGuide,
}: AndroidAutoSimulatorProps) {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const [audioProgress, setAudioProgress] = useState(28);
  const [isCarVideoPlaying, setIsCarVideoPlaying] = useState(true);
  const [carVideoProgress, setCarVideoProgress] = useState(34);
  const [isVideoFullscreen, setIsVideoFullscreen] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null);

  const carFavorites = favorites.filter((f) => f.pinnedToCar);
  const isDriving = settings.carGear === 'driving';
  const showLockedDrivingView = isDriving && !settings.bypassDrivingLock;
  const imagesHidden = settings.quotaTier === 'ultra_text' || settings.blockImages;

  useEffect(() => {
    if (!isCarVideoPlaying || !currentSite.isVideoPortal) return;
    const timer = setInterval(() => {
      setCarVideoProgress((prev) => (prev >= 100 ? 0 : prev + 1));
    }, 800);
    return () => clearInterval(timer);
  }, [isCarVideoPlaying, currentSite.isVideoPortal]);

  useEffect(() => {
    if (!isPlayingAudio) return;
    const timer = setInterval(() => {
      setAudioProgress((prev) => (prev >= 100 ? 0 : prev + 2));
    }, 500);
    return () => clearInterval(timer);
  }, [isPlayingAudio]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const toggleAudioReadout = () => {
    const next = !isPlayingAudio;
    setIsPlayingAudio(next);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      if (next) {
        const utterance = new SpeechSynthesisUtterance(currentSite.summaryForAudio);
        utterance.lang = 'th-TH';
        utterance.rate = 1.0;
        utterance.onend = () => setIsPlayingAudio(false);
        utterance.onerror = () => setIsPlayingAudio(false);
        window.speechSynthesis.speak(utterance);
      }
    }
  };

  const triggerVoicePrompt = () => {
    setVoiceFeedback('ลองพูด: "เปิดเรดาร์ฝน กทม." หรือ "อ่านข่าวเทคโนโลยี"');
    setTimeout(() => setVoiceFeedback(null), 3000);
  };

  const cycleQuotaTier = () => {
    const order: QuotaTier[] = ['normal', 'balanced', 'ultra_text'];
    const next = order[(order.indexOf(settings.quotaTier) + 1) % order.length];
    onUpdateSettings({ quotaTier: next });
  };

  return (
    <div className="space-y-4">
      {/* Head Unit Control Header (Gear P/D Simulation + Dev Bypass Control) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="font-display text-base font-bold text-slate-100">
              หน้าจอรถยนต์ Android Auto
            </h2>
            <span className="text-xs text-amber-400">· โหมดนักพัฒนาเปิดอิสระ</span>
          </div>
          <p className="text-xs text-slate-400">
            เปิดเล่น YouTube และท่องเว็บเต็มรูปแบบได้ทั้งขณะจอดและขณะขับรถ
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Developer Unrestricted Mode Toggle */}
          <button
            type="button"
            onClick={() =>
              onUpdateSettings({ bypassDrivingLock: !settings.bypassDrivingLock })
            }
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
              settings.bypassDrivingLock
                ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                : 'border-white/10 bg-[#111622] text-slate-400'
            }`}
          >
            {settings.bypassDrivingLock ? (
              <Unlock className="h-3.5 w-3.5" />
            ) : (
              <Lock className="h-3.5 w-3.5" />
            )}
            <span>
              {settings.bypassDrivingLock ? 'Dev Bypass: เปิดอิสระ' : 'จำลองล็อกตามกฎ Google'}
            </span>
          </button>

          {/* Gear Selector Segmented Control */}
          <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#111622] p-1">
            {(
              [
                { id: 'parked', label: 'P · จอดรถ' },
                { id: 'driving', label: 'D · ขับขี่' },
              ] as { id: CarGear; label: string }[]
            ).map((gear) => {
              const active = settings.carGear === gear.id;
              return (
                <button
                  key={gear.id}
                  type="button"
                  onClick={() => onUpdateSettings({ carGear: gear.id })}
                  className={`min-h-[34px] rounded-lg px-3 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
                    active
                      ? gear.id === 'parked'
                        ? 'bg-emerald-500 text-slate-950 font-semibold'
                        : 'bg-amber-500 text-slate-950 font-semibold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {gear.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Widescreen Automotive Head Unit Display */}
      <div className="relative flex min-h-[470px] w-full overflow-hidden rounded-3xl border border-white/15 bg-[#090D16] shadow-2xl shadow-black/70">
        {/* Android Auto Coolwalk Left System Rail */}
        <aside
          aria-label="แถบระบบ Android Auto"
          className="flex w-[74px] shrink-0 flex-col items-center justify-between border-r border-white/10 bg-[#07090F] py-4"
        >
          {/* Clock & Phone Signal */}
          <div className="flex flex-col items-center gap-1 text-center">
            <span className="font-mono text-sm font-semibold text-slate-100">08:15</span>
            <div className="flex items-center gap-1 text-[10px] font-mono text-slate-400">
              <Wifi className="h-3 w-3" />
              <span>5G</span>
            </div>
          </div>

          {/* Active Dock Apps */}
          <div className="flex flex-col items-center gap-3">
            <button
              type="button"
              onClick={() => onChangeCarScreen('browser')}
              title="Sun Browser"
              aria-label="เปิด Sun Browser บนจอรถ"
              className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-transform active:scale-95 ${
                carScreen === 'browser'
                  ? 'bg-amber-500 text-slate-950 ring-2 ring-amber-400/40'
                  : 'bg-[#161C2B] text-amber-400 hover:bg-[#1E263A]'
              }`}
            >
              <Sun className="h-6 w-6 stroke-[2.4]" />
            </button>

            <button
              type="button"
              onClick={() => onChangeCarScreen('favorites')}
              title="Car Favorites"
              aria-label="เปิดรายการ Favorites บนจอรถ"
              className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-colors ${
                carScreen === 'favorites'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                  : 'bg-[#161C2B] text-slate-300 hover:bg-[#1E263A]'
              }`}
            >
              <Star className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={triggerVoicePrompt}
              title="คำสั่งเสียง"
              aria-label="สั่งงานด้วยเสียง"
              className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#161C2B] text-slate-300 hover:bg-[#1E263A] hover:text-amber-300"
            >
              <Mic className="h-5 w-5" />
            </button>
          </div>

          {/* App Launcher Grid Button */}
          <button
            type="button"
            onClick={() =>
              onChangeCarScreen(carScreen === 'launcher' ? 'browser' : 'launcher')
            }
            title="หน้าแอปทั้งหมด Android Auto"
            aria-label="สลับหน้าแอปทั้งหมด"
            className={`flex h-12 w-12 items-center justify-center rounded-2xl transition-colors ${
              carScreen === 'launcher'
                ? 'bg-white text-slate-950'
                : 'bg-[#111622] text-slate-300 hover:bg-white/10'
            }`}
          >
            <Grid className="h-5 w-5" />
          </button>
        </aside>

        {/* Main Head Unit Viewport */}
        <div className="relative flex flex-1 flex-col overflow-hidden bg-[#0C111C]">
          {/* Car App Launcher View */}
          {carScreen === 'launcher' && (
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-xl font-bold text-slate-100">
                    แอปพลิเคชันใน Android Auto
                  </h3>
                  <span className="text-xs text-slate-400">
                    Unknown Sources เปิดใช้งานแล้ว
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  กดไอคอน Sun Browser เพื่อเข้าสู่ตัวบราวเซอร์บนหน้าจอรถยนต์
                </p>
              </div>

              <div className="my-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
                <button
                  type="button"
                  onClick={() => onChangeCarScreen('browser')}
                  className="group flex min-h-[124px] flex-col items-center justify-center gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 transition-colors hover:bg-amber-500/20"
                >
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-500 text-slate-950 transition-transform group-hover:scale-105">
                    <Sun className="h-7 w-7 stroke-[2.4]" />
                  </span>
                  <div className="text-center">
                    <div className="font-display text-sm font-bold text-amber-300">
                      Sun Browser
                    </div>
                    <div className="text-[11px] text-slate-400">Sideloaded · Dev</div>
                  </div>
                </button>

                <div className="flex min-h-[124px] flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-[#111622] p-4 opacity-80">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-500/20 text-sky-400">
                    <Compass className="h-7 w-7" />
                  </span>
                  <div className="text-center">
                    <div className="font-display text-sm font-semibold text-slate-200">
                      แผนที่นำทาง
                    </div>
                    <div className="text-[11px] text-slate-500">ระบบรถ</div>
                  </div>
                </div>

                <div className="flex min-h-[124px] flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-[#111622] p-4 opacity-80">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-400">
                    <Music className="h-7 w-7" />
                  </span>
                  <div className="text-center">
                    <div className="font-display text-sm font-semibold text-slate-200">
                      เพลงและเสียง
                    </div>
                    <div className="text-[11px] text-slate-500">ระบบรถ</div>
                  </div>
                </div>

                <div className="flex min-h-[124px] flex-col items-center justify-center gap-3 rounded-2xl border border-white/10 bg-[#111622] p-4 opacity-80">
                  <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/20 text-emerald-400">
                    <Phone className="h-7 w-7" />
                  </span>
                  <div className="text-center">
                    <div className="font-display text-sm font-semibold text-slate-200">
                      โทรศัพท์
                    </div>
                    <div className="text-[11px] text-slate-500">ระบบรถ</div>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-white/10 pt-3 text-xs text-slate-400">
                <span>ติดตั้งส่วนตัวผ่าน ADB Installer Verification</span>
                <button
                  type="button"
                  onClick={onOpenSetupGuide}
                  className="font-medium text-amber-400 hover:text-amber-300"
                >
                  ดูคำสั่งติดตั้ง &gt;
                </button>
              </div>
            </div>
          )}

          {/* Car Favorites Template View */}
          {carScreen === 'favorites' && (
            <div className="flex flex-1 flex-col p-5">
              <div className="mb-4 flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onChangeCarScreen('browser')}
                    className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#161C2B] text-slate-200 hover:bg-amber-500 hover:text-slate-950"
                    aria-label="กลับไปบราวเซอร์บนรถ"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-100">
                      Car Favorites · เว็บโปรดบนจอรถ
                    </h3>
                    <p className="text-xs text-slate-400">
                      ปุ่มขนาดใหญ่พิเศษ กดง่ายขณะจอดรถหรือสั่งอ่านเสียงขณะขับ
                    </p>
                  </div>
                </div>
                <span className="font-mono text-xs text-amber-400">
                  {carFavorites.length} รายการ
                </span>
              </div>

              {carFavorites.length === 0 ? (
                <div className="flex flex-1 items-center justify-center text-sm text-slate-400">
                  ยังไม่มีเว็บที่ปักหมุดขึ้นจอรถ (เปิดหน้า Favorites บนจอมือถือเพื่อกดไอคอนรถ)
                </div>
              ) : (
                <div className="grid flex-1 grid-cols-1 gap-3 overflow-y-auto sun-scroll sm:grid-cols-2">
                  {carFavorites.map((fav) => (
                    <button
                      key={fav.id}
                      type="button"
                      onClick={() => {
                        onNavigateFromCar(fav.url);
                        onChangeCarScreen('browser');
                      }}
                      className="flex min-h-[68px] items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#111622] px-4 py-3 text-left transition-colors hover:border-amber-500/50 hover:bg-[#161C2B]"
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        <span
                          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-display text-sm font-bold text-slate-950"
                          style={{ backgroundColor: fav.accentHex }}
                        >
                          {fav.monogram}
                        </span>
                        <div className="min-w-0">
                          <div className="truncate font-display text-base font-semibold text-slate-100">
                            {fav.title}
                          </div>
                          <div className="truncate text-xs text-slate-400">
                            {fav.subtitle}
                          </div>
                        </div>
                      </div>
                      <span className="shrink-0 text-xs font-medium text-amber-400">
                        {isDriving ? 'ฟังเสียง' : 'เปิดเว็บ'}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Main Sun Browser Car App View */}
          {carScreen === 'browser' && (
            <div className="flex flex-1 flex-col overflow-hidden">
              {/* Oversized Car Header Bar */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0A0E17] px-4 py-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onChangeCarScreen('launcher')}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#161C2B] text-slate-200 hover:bg-white/10"
                    aria-label="กลับหน้าแอป"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-bold text-amber-400">
                        Sun Browser
                      </span>
                      <span className="text-xs text-slate-500">·</span>
                      <span className="truncate font-mono text-xs text-slate-300">
                        {currentSite.domain}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-400">
                      {showLockedDrivingView
                        ? 'CarAppService · โหมดปลอดภัยขณะขับขี่'
                        : isDriving
                        ? 'Gear D (Dev Unrestricted) · เปิด YouTube และเว็บเต็มรูปแบบ'
                        : 'Gear P · แสดงผลเต็มจอรถ'}
                    </div>
                  </div>
                </div>

                {/* Car Quick Controls (Oversized targets) */}
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ adBlockEnabled: !settings.adBlockEnabled })
                    }
                    className={`flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors ${
                      settings.adBlockEnabled
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                        : 'border-white/10 bg-[#161C2B] text-slate-400'
                    }`}
                  >
                    {settings.adBlockEnabled ? (
                      <Shield className="h-4 w-4" />
                    ) : (
                      <ShieldOff className="h-4 w-4" />
                    )}
                    <span>Shield</span>
                  </button>

                  <button
                    type="button"
                    onClick={cycleQuotaTier}
                    className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/15 px-3 text-xs font-semibold text-amber-300 hover:bg-amber-500/25"
                  >
                    <Zap className="h-4 w-4" />
                    <span>
                      {settings.quotaTier === 'ultra_text'
                        ? 'ข้อความล้วน'
                        : settings.quotaTier === 'balanced'
                        ? 'ประหยัดสมดุล'
                        : 'ปกติ'}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onChangeCarScreen('favorites')}
                    className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-white/10 bg-[#161C2B] px-3 text-xs font-semibold text-slate-200 hover:border-amber-500/40"
                  >
                    <Star className="h-4 w-4 text-amber-400" />
                    <span>Favorites</span>
                  </button>
                </div>
              </div>

              {/* Quick Car Favorites Strip */}
              <div className="flex items-center gap-2 overflow-x-auto border-b border-white/10 bg-[#0E1422] px-4 py-2 sun-scroll">
                <span className="text-[11px] font-medium text-slate-400 shrink-0 mr-1">
                  Quick Car:
                </span>
                {carFavorites.slice(0, 6).map((fav) => {
                  const active = fav.url === currentSite.url;
                  return (
                    <button
                      key={fav.id}
                      type="button"
                      onClick={() => onNavigateFromCar(fav.url)}
                      className={`flex min-h-[38px] shrink-0 items-center gap-2 rounded-xl border px-3 text-xs font-medium transition-colors ${
                        active
                          ? 'border-amber-500 bg-amber-500 text-slate-950 font-semibold'
                          : 'border-white/10 bg-[#161C2B] text-slate-200 hover:border-amber-500/40'
                      }`}
                    >
                      <span>{fav.title}</span>
                    </button>
                  );
                })}
              </div>

              {/* Body: Unrestricted WebView + YouTube Player when Parked OR Dev Bypass ON */}
              {!showLockedDrivingView ? (
                <div className="flex-1 overflow-y-auto sun-scroll p-5">
                  {!settings.adBlockEnabled && (
                    <div className="mb-4 rounded-xl border border-rose-500/30 bg-rose-950/30 px-4 py-2.5 text-xs text-rose-200">
                      <span className="font-mono text-rose-400 mr-2">[AD]</span>
                      {currentSite.adBannerText}
                    </div>
                  )}

                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs text-emerald-400">
                        {isDriving ? 'กำลังขับขี่ (Gear D · Dev เปิดอิสระ)' : 'จอดรถสนิท (Gear P)'} ·{' '}
                        {settings.adBlockEnabled
                          ? `บล็อกโฆษณา ${currentSite.adsCount} รายการ`
                          : 'ปิดการบล็อกโฆษณา'}
                      </span>
                      <button
                        type="button"
                        onClick={toggleAudioReadout}
                        className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/10 bg-[#161C2B] px-3 text-xs font-medium text-amber-300 hover:border-amber-500/40"
                      >
                        {isPlayingAudio ? (
                          <Pause className="h-3.5 w-3.5" />
                        ) : (
                          <Volume2 className="h-3.5 w-3.5" />
                        )}
                        <span>{isPlayingAudio ? 'หยุดอ่านเสียง' : 'อ่านออกเสียง'}</span>
                      </button>
                    </div>

                    {/* Interactive Widescreen YouTube Car Browser Player */}
                    {currentSite.isVideoPortal && (
                      <div className="overflow-hidden rounded-2xl border border-white/15 bg-[#07090F]">
                        <div
                          className={`relative flex flex-col justify-between bg-gradient-to-br from-[#1A2033] via-[#0F1422] to-[#07090F] p-4 transition-all ${
                            isVideoFullscreen ? 'h-64' : 'h-48'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <span className="font-display font-bold text-rose-400">
                                {currentSite.domain.includes('tiktok')
                                  ? 'TikTok WebView'
                                  : 'YouTube WebView'}
                              </span>
                              <span className="text-slate-500">·</span>
                              <span className="font-mono text-amber-300">
                                {settings.quotaTier === 'ultra_text'
                                  ? 'Audio Mode (ประหยัดสูงสุด)'
                                  : settings.quotaTier === 'balanced'
                                  ? '360p Quota Saver'
                                  : '1080p HD'}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setIsVideoFullscreen((f) => !f)}
                              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/10 bg-black/40 px-2.5 text-xs text-slate-200 hover:border-amber-500/40"
                            >
                              <Maximize2 className="h-3.5 w-3.5" />
                              <span>{isVideoFullscreen ? 'ย่อจอ' : 'ขยายจอ'}</span>
                            </button>
                          </div>

                          {/* Center Playback Controls */}
                          <div className="flex items-center justify-center gap-6">
                            <button
                              type="button"
                              onClick={() =>
                                setCarVideoProgress((p) => Math.max(0, p - 10))
                              }
                              className="flex h-11 px-3 items-center justify-center rounded-xl bg-white/10 font-mono text-xs text-slate-200 hover:bg-white/20"
                            >
                              -10s
                            </button>

                            <button
                              type="button"
                              onClick={() => setIsCarVideoPlaying((p) => !p)}
                              aria-label={isCarVideoPlaying ? 'หยุดเล่นวิดีโอ' : 'เล่นวิดีโอ'}
                              className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-500 text-slate-950 shadow-lg transition-transform active:scale-95"
                            >
                              {isCarVideoPlaying ? (
                                <Pause className="h-7 w-7 fill-slate-950" />
                              ) : (
                                <Play className="h-7 w-7 fill-slate-950 ml-1" />
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setCarVideoProgress((p) => Math.min(100, p + 10))
                              }
                              className="flex h-11 px-3 items-center justify-center rounded-xl bg-white/10 font-mono text-xs text-slate-200 hover:bg-white/20"
                            >
                              +10s
                            </button>
                          </div>

                          {/* Interactive Progress Bar */}
                          <div className="space-y-1.5">
                            <input
                              type="range"
                              min={0}
                              max={100}
                              value={carVideoProgress}
                              onChange={(e) => setCarVideoProgress(Number(e.target.value))}
                              aria-label="แถบเวลาเล่นวิดีโอ"
                              className="h-1.5 w-full cursor-pointer accent-amber-500"
                            />
                            <div className="flex items-center justify-between font-mono text-[11px] text-slate-300">
                              <span>
                                {isCarVideoPlaying
                                  ? 'กำลังเล่นวิดีโอบน Android Auto'
                                  : 'หยุดชั่วคราว'}
                              </span>
                              <span>
                                {carVideoProgress}% · {currentSite.videoDuration ?? '14:28'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    <h3
                      className="font-display text-xl font-bold leading-snug text-slate-100"
                      style={{ textWrap: 'balance' }}
                    >
                      {currentSite.title}
                    </h3>

                    <div className="grid gap-4 md:grid-cols-2">
                      {currentSite.blocks.map((block, idx) => (
                        <div
                          key={idx}
                          className="rounded-2xl border border-white/10 bg-[#111622] p-4 space-y-2"
                        >
                          <h4 className="font-display text-sm font-semibold text-amber-300">
                            {block.heading}
                          </h4>
                          {block.imageLabel && imagesHidden && (
                            <div className="flex items-center gap-2 rounded-lg border border-dashed border-amber-500/30 px-2.5 py-1.5 text-[11px] text-slate-400">
                              <ImageOff className="h-3.5 w-3.5 text-amber-400 shrink-0" />
                              <span className="truncate">
                                ซ่อนรูปเพื่อประหยัดเน็ต ({block.imageSavedKb ?? 450} KB)
                              </span>
                            </div>
                          )}
                          <p className="text-sm leading-relaxed text-slate-300">
                            {block.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                /* OPTIONAL LOCKED VIEW (Only shown when Dev Bypass is explicitly turned OFF) */
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div className="flex items-center justify-between gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <Lock className="h-5 w-5 shrink-0 text-amber-400" />
                      <div className="text-xs leading-relaxed text-amber-100">
                        <span className="font-semibold">กำลังจำลองการล็อกตามกฎมาตรฐาน Google (Gear D):</span>{' '}
                        คุณสามารถกดปลดล็อกเป็นโหมดนักพัฒนาเพื่อเล่น YouTube ขณะขับรถได้ตลอดเวลา
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ bypassDrivingLock: true })}
                      className="shrink-0 rounded-xl bg-amber-500 px-3 py-2 text-xs font-bold text-slate-950"
                    >
                      ปลดล็อกเล่น YouTube
                    </button>
                  </div>

                  {/* Car-Safe Audio Reader Card */}
                  <div className="my-4 rounded-2xl border border-white/10 bg-[#111622] p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3.5">
                        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-500 text-slate-950">
                          <Headphones className="h-7 w-7" />
                        </span>
                        <div>
                          <div className="text-xs font-medium text-amber-400">
                            กำลังเตรียมอ่านผ่านลำโพงรถ · {currentSite.domain}
                          </div>
                          <h4 className="mt-0.5 font-display text-base font-bold text-slate-100 line-clamp-1">
                            {currentSite.title}
                          </h4>
                          <p className="mt-1 text-xs text-slate-400 line-clamp-2">
                            {currentSite.summaryForAudio}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center gap-4">
                      <button
                        type="button"
                        onClick={toggleAudioReadout}
                        className="flex h-14 min-w-[140px] items-center justify-center gap-2 rounded-2xl bg-amber-500 px-5 text-sm font-bold text-slate-950 hover:bg-amber-400"
                      >
                        {isPlayingAudio ? (
                          <>
                            <Pause className="h-5 w-5 fill-slate-950" />
                            <span>หยุดอ่าน</span>
                          </>
                        ) : (
                          <>
                            <Play className="h-5 w-5 fill-slate-950" />
                            <span>เล่นเสียงอ่าน</span>
                          </>
                        )}
                      </button>

                      <div className="flex-1 space-y-1.5">
                        <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                          <div
                            className="h-full rounded-full bg-amber-500 transition-all duration-300"
                            style={{ width: `${audioProgress}%` }}
                          />
                        </div>
                        <div className="flex justify-between font-mono text-[11px] text-slate-400">
                          <span>{isPlayingAudio ? 'กำลังอ่านเนื้อหา...' : 'พร้อมอ่านออกเสียง'}</span>
                          <span>{audioProgress}%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Quick Voice / Switch Hint */}
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>เลือกเว็บอื่นจากแถบ Quick Car ด้านบนเพื่อฟังต่อเนื่องได้ทันที</span>
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ carGear: 'parked' })}
                      className="inline-flex items-center gap-1.5 font-medium text-emerald-400 hover:text-emerald-300"
                    >
                      <Car className="h-4 w-4" />
                      <span>จำลองเข้าเกียร์ P (จอดรถ)</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Voice Toast inside Car Screen */}
          {voiceFeedback && (
            <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-2xl border border-amber-500/40 bg-[#161C2B] px-4 py-2.5 text-xs font-medium text-amber-200 shadow-xl">
              {voiceFeedback}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
