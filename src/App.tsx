import { useEffect, useState } from 'react';
import { AndroidAutoSimulator } from './components/AndroidAutoSimulator';
import { ApkExportStudio } from './components/ApkExportStudio';
import { PhoneSimulator } from './components/PhoneSimulator';
import { TopBar } from './components/TopBar';
import { downloadAndroidProjectZip } from './utils/androidProjectGenerator';
import {
  DEFAULT_FAVORITES,
  DEFAULT_SETTINGS,
  resolveSampleSite,
} from './data/mockWebsites';
import {
  BrowserSessionStats,
  CarScreen,
  FavoriteItem,
  PhoneScreen,
  SampleSite,
  StudioView,
  SunBrowserSettings,
} from './types/browser';

const STORAGE_FAV_KEY = 'sun_browser_favorites_v4';
const STORAGE_SETTINGS_KEY = 'sun_browser_settings_v4';

const ACCENT_CYCLE = ['#F59E0B', '#38BDF8', '#10B981', '#A78BFA', '#FB7185', '#FBBF24'];

export default function App() {
  const [activeView, setActiveView] = useState<StudioView>('dual');
  const [phoneScreen, setPhoneScreen] = useState<PhoneScreen>('home');
  const [carScreen, setCarScreen] = useState<CarScreen>('browser');

  const [favorites, setFavorites] = useState<FavoriteItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_FAV_KEY);
      if (saved) return JSON.parse(saved) as FavoriteItem[];
    } catch {
      // Ignore storage read error
    }
    return DEFAULT_FAVORITES;
  });

  const [settings, setSettings] = useState<SunBrowserSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_SETTINGS_KEY);
      if (saved) return { ...DEFAULT_SETTINGS, ...(JSON.parse(saved) as Partial<SunBrowserSettings>) };
    } catch {
      // Ignore storage read error
    }
    return DEFAULT_SETTINGS;
  });

  const [history, setHistory] = useState<string[]>([
    'https://m.youtube.com/watch?v=sun-browser-drive',
  ]);
  const [historyIndex, setHistoryIndex] = useState(0);

  const [sessionStats, setSessionStats] = useState<BrowserSessionStats>({
    totalAdsBlocked: 42,
    totalTrackersBlocked: 28,
    totalDataSavedMb: 18.4,
    pagesLoaded: 6,
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_FAV_KEY, JSON.stringify(favorites));
    } catch {
      // Ignore storage write error
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage write error
    }
  }, [settings]);

  const currentUrl = history[historyIndex] ?? DEFAULT_FAVORITES[0].url;
  const currentSite = resolveSampleSite(currentUrl);

  const recordPageTelemetry = (site: SampleSite, nextSettings: SunBrowserSettings) => {
    const activeKb =
      nextSettings.quotaTier === 'ultra_text'
        ? site.ultraTextKb
        : nextSettings.quotaTier === 'balanced'
        ? site.balancedKb
        : nextSettings.adBlockEnabled
        ? Math.round(site.originalKb * 0.68)
        : site.originalKb;
    const savedMb = Math.max(0, (site.originalKb - activeKb) / 1024);

    setSessionStats((prev) => ({
      totalAdsBlocked: prev.totalAdsBlocked + (nextSettings.adBlockEnabled ? site.adsCount : 0),
      totalTrackersBlocked:
        prev.totalTrackersBlocked + (nextSettings.adBlockEnabled ? site.trackersCount : 0),
      totalDataSavedMb: Number((prev.totalDataSavedMb + savedMb).toFixed(2)),
      pagesLoaded: prev.pagesLoaded + 1,
    }));
  };

  const handleNavigate = (url: string) => {
    const site = resolveSampleSite(url);
    const nextHistory = history.slice(0, historyIndex + 1);
    nextHistory.push(url);
    setHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
    setPhoneScreen('page');
    recordPageTelemetry(site, settings);
  };

  const handleNavigateFromCar = (url: string) => {
    const site = resolveSampleSite(url);
    const nextHistory = history.slice(0, historyIndex + 1);
    nextHistory.push(url);
    setHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
    recordPageTelemetry(site, settings);
  };

  const handleBack = () => {
    if (phoneScreen === 'favorites') {
      setPhoneScreen('home');
      return;
    }
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      setPhoneScreen('page');
    } else {
      setPhoneScreen('home');
    }
  };

  const handleForward = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      setPhoneScreen('page');
    }
  };

  const handleReload = () => {
    recordPageTelemetry(currentSite, settings);
  };

  const handleUpdateSettings = (patch: Partial<SunBrowserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  };

  const handleAddFavorite = (title: string, url: string) => {
    const cleanDomain = url.replace(/^https?:\/\//i, '').split('/')[0];
    const monogram = title.slice(0, 2).toUpperCase();
    const accentHex = ACCENT_CYCLE[favorites.length % ACCENT_CYCLE.length];
    const nextFav: FavoriteItem = {
      id: `fav-${Date.now()}`,
      title,
      subtitle: cleanDomain,
      url,
      monogram,
      accentHex,
      pinnedToPhone: true,
      pinnedToCar: true,
      isQuick: true,
    };
    setFavorites((prev) => [nextFav, ...prev]);
  };

  const handleToggleFavoritePin = (id: string, target: 'phone' | 'car' | 'quick') => {
    setFavorites((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (target === 'phone') return { ...item, pinnedToPhone: !item.pinnedToPhone };
        if (target === 'car') return { ...item, pinnedToCar: !item.pinnedToCar };
        return { ...item, isQuick: !item.isQuick };
      })
    );
  };

  const handleDeleteFavorite = (id: string) => {
    setFavorites((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearSession = () => {
    setSessionStats({
      totalAdsBlocked: 0,
      totalTrackersBlocked: 0,
      totalDataSavedMb: 0,
      pagesLoaded: 0,
    });
  };

  const handleSendToCarAudio = (site: SampleSite) => {
    if (site.url !== currentSite.url) {
      handleNavigateFromCar(site.url);
    }
    setCarScreen('browser');
    if (activeView === 'phone') {
      setActiveView('dual');
    }
  };

  const handleResetDemo = () => {
    setFavorites(DEFAULT_FAVORITES);
    setSettings(DEFAULT_SETTINGS);
    setHistory([DEFAULT_FAVORITES[0].url]);
    setHistoryIndex(0);
    setPhoneScreen('home');
    setCarScreen('browser');
    setSessionStats({
      totalAdsBlocked: 42,
      totalTrackersBlocked: 28,
      totalDataSavedMb: 18.4,
      pagesLoaded: 6,
    });
  };

  const activeModeLabel =
    settings.quotaTier === 'ultra_text'
      ? 'ข้อความล้วน'
      : settings.quotaTier === 'balanced'
      ? 'ประหยัดเน็ตสมดุล'
      : 'ปกติ';

  const handleQuickExportZip = () => {
    void downloadAndroidProjectZip({
      appName: 'Sun Browser',
      packageName: 'com.sunbrowser.app',
      favorites,
      settings,
    });
    setActiveView('setup');
  };

  return (
    <div className="min-h-screen bg-[#07090F] text-slate-100">
      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        onQuickExportZip={handleQuickExportZip}
      />

      <main className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6">
        {activeView === 'dual' && (
          <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[400px_minmax(0,1fr)]">
            {/* Left Focal Column: Android Smartphone Simulator */}
            <section aria-label="ตัวจำลองจอมือถือ Android">
              <div className="mb-3 flex items-center justify-between px-1">
                <h1 className="font-display text-base font-bold text-slate-100">
                  สมาร์ทโฟน Android
                </h1>
                <span className="text-xs text-slate-400">
                  แถบนิ้วโป้ง · Quick & Favorite
                </span>
              </div>
              <PhoneSimulator
                screen={phoneScreen}
                onChangeScreen={setPhoneScreen}
                currentUrl={currentUrl}
                currentSite={currentSite}
                canGoBack={historyIndex > 0 || phoneScreen === 'favorites'}
                canGoForward={historyIndex < history.length - 1}
                onNavigate={handleNavigate}
                onBack={handleBack}
                onForward={handleForward}
                onReload={handleReload}
                favorites={favorites}
                onAddFavorite={handleAddFavorite}
                onToggleFavoritePin={handleToggleFavoritePin}
                onDeleteFavorite={handleDeleteFavorite}
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                sessionStats={sessionStats}
                onClearSession={handleClearSession}
                onSendToCarAudio={handleSendToCarAudio}
              />
            </section>

            {/* Right Column: Android Auto Head Unit + Synced Status */}
            <section aria-label="ตัวจำลองจอรถ Android Auto" className="space-y-6">
              <AndroidAutoSimulator
                carScreen={carScreen}
                onChangeCarScreen={setCarScreen}
                currentSite={currentSite}
                onNavigateFromCar={handleNavigateFromCar}
                favorites={favorites}
                settings={settings}
                onUpdateSettings={handleUpdateSettings}
                onOpenSetupGuide={() => setActiveView('setup')}
              />

              {/* Synced Status Strip (Clean hairline surface, zero nested cards) */}
              <div className="grid grid-cols-1 divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#111622] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                <div className="p-4">
                  <div className="text-xs text-slate-400">สถานะตัวกรองที่ซิงก์กัน</div>
                  <div className="mt-1 flex items-center gap-2 text-sm font-semibold">
                    <span className={settings.adBlockEnabled ? 'text-emerald-400' : 'text-slate-400'}>
                      {settings.adBlockEnabled ? 'Ad-Block เปิด' : 'Ad-Block ปิด'}
                    </span>
                    <span className="text-slate-600">·</span>
                    <span className="text-amber-400">{activeModeLabel}</span>
                  </div>
                </div>

                <div className="p-4">
                  <div className="text-xs text-slate-400">ปริมาณข้อมูลที่ประหยัดได้</div>
                  <div className="mt-1 font-mono text-lg font-semibold text-emerald-400">
                    {sessionStats.totalDataSavedMb.toFixed(1)} MB
                    <span className="ml-2 text-xs font-normal text-slate-400">
                      ({sessionStats.totalAdsBlocked} โฆษณา)
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 p-4">
                  <div>
                    <div className="text-xs text-slate-400">ส่งออกโค้ดทำไฟล์ .APK</div>
                    <div className="mt-1 text-sm font-medium text-slate-200">
                      Kotlin + GitHub Actions
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={handleResetDemo}
                      className="rounded-lg border border-white/10 bg-[#07090F] px-2.5 py-2 text-xs text-slate-400 hover:text-slate-200 whitespace-nowrap"
                    >
                      รีเซ็ต
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveView('setup')}
                      className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-300 hover:bg-amber-500/20 whitespace-nowrap"
                    >
                      เปิดหน้าส่งออก
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {activeView === 'phone' && (
          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[410px_minmax(0,1fr)]">
            <PhoneSimulator
              screen={phoneScreen}
              onChangeScreen={setPhoneScreen}
              currentUrl={currentUrl}
              currentSite={currentSite}
              canGoBack={historyIndex > 0 || phoneScreen === 'favorites'}
              canGoForward={historyIndex < history.length - 1}
              onNavigate={handleNavigate}
              onBack={handleBack}
              onForward={handleForward}
              onReload={handleReload}
              favorites={favorites}
              onAddFavorite={handleAddFavorite}
              onToggleFavoritePin={handleToggleFavoritePin}
              onDeleteFavorite={handleDeleteFavorite}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              sessionStats={sessionStats}
              onClearSession={handleClearSession}
              onSendToCarAudio={handleSendToCarAudio}
            />

            <div className="space-y-6 rounded-2xl border border-white/10 bg-[#111622] p-6">
              <div>
                <h1 className="font-display text-xl font-bold text-slate-100">
                  มุมมองสมาร์ทโฟน Sun Browser
                </h1>
                <p className="mt-1 text-sm text-slate-400">
                  ออกแบบให้กดปุ่ม Quick และ Favorite ได้ด้วยนิ้วโป้งข้างเดียว พร้อมสลับระดับประหยัดโควต้าได้ทันทีจากแถบล่าง
                </p>
              </div>

              <div className="divide-y divide-white/10 border-y border-white/10 text-sm">
                <div className="flex items-center justify-between py-3">
                  <span className="text-slate-400">เว็บที่กำลังเปิด</span>
                  <span className="font-mono text-amber-300">{currentSite.domain}</span>
                </div>
                <div className="flex items-center justify-between py-3">
                  <span className="text-slate-400">โหมดประหยัดโควต้า</span>
                  <span className="font-medium text-slate-100">{activeModeLabel}</span>
                </div>
                <div className="flex items-center justify-between py-3">
                  <span className="text-slate-400">เว็บที่ปักหมุดขึ้น Android Auto</span>
                  <span className="font-mono text-emerald-400">
                    {favorites.filter((f) => f.pinnedToCar).length} เว็บไซต์
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => setActiveView('car')}
                  className="rounded-xl bg-amber-500 px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-amber-400"
                >
                  สลับไปดูหน้าจอ Android Auto
                </button>
                <button
                  type="button"
                  onClick={() => setActiveView('dual')}
                  className="rounded-xl border border-white/10 bg-[#07090F] px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-amber-500/40"
                >
                  แสดงคู่ 2 หน้าจอ
                </button>
              </div>
            </div>
          </div>
        )}

        {activeView === 'car' && (
          <div className="mx-auto max-w-5xl space-y-6">
            <AndroidAutoSimulator
              carScreen={carScreen}
              onChangeCarScreen={setCarScreen}
              currentSite={currentSite}
              onNavigateFromCar={handleNavigateFromCar}
              favorites={favorites}
              settings={settings}
              onUpdateSettings={handleUpdateSettings}
              onOpenSetupGuide={() => setActiveView('setup')}
            />
          </div>
        )}

        {activeView === 'setup' && (
          <ApkExportStudio favorites={favorites} settings={settings} />
        )}
      </main>
    </div>
  );
}
