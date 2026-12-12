import { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  FolderGit2,
  PackageCheck,
  Smartphone,
  Terminal,
} from 'lucide-react';
import { FavoriteItem, SunBrowserSettings } from '../types/browser';
import {
  downloadAndroidProjectZip,
  generateAndroidProjectFiles,
} from '../utils/androidProjectGenerator';
import { DeveloperSetupGuide } from './DeveloperSetupGuide';

interface ApkExportStudioProps {
  favorites: FavoriteItem[];
  settings: SunBrowserSettings;
}

export function ApkExportStudio({ favorites, settings }: ApkExportStudioProps) {
  const [appName, setAppName] = useState('Sun Browser');
  const [packageName, setPackageName] = useState('com.sunbrowser.app');
  const [selectedPath, setSelectedPath] = useState('.github/workflows/build-apk.yml');
  const [copied, setCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadDone, setDownloadDone] = useState(false);
  const [activeTab, setActiveTab] = useState<'export' | 'adb'>('export');

  const files = useMemo(
    () =>
      generateAndroidProjectFiles({
        appName,
        packageName,
        favorites,
        settings,
      }),
    [appName, packageName, favorites, settings]
  );

  const activeFile = files.find((f) => f.path === selectedPath) ?? files[0];

  const handleDownloadZip = async () => {
    setIsDownloading(true);
    try {
      await downloadAndroidProjectZip({
        appName,
        packageName,
        favorites,
        settings,
      });
      setDownloadDone(true);
      setTimeout(() => setDownloadDone(false), 3000);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleCopyFile = () => {
    if (!activeFile) return;
    navigator.clipboard?.writeText(activeFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 py-2">
      {/* Header + Sub-tabs */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <h1
            className="font-display text-2xl font-bold text-slate-100"
            style={{ textWrap: 'balance' }}
          >
            ส่งออกโปรเจกต์ Android Kotlin + GitHub Actions Build APK
          </h1>
          <p className="mt-1.5 text-sm text-slate-400">
            ซิงก์ Favorite ({favorites.map((f) => f.title).join(', ')}) และค่าบล็อกโฆษณา/ประหยัดโควต้าลงโค้ดจริง พร้อมสคริปต์ Build ไฟล์ .apk ออนไลน์
          </p>
        </div>

        <div className="flex items-center gap-1 rounded-xl border border-white/10 bg-[#111622] p-1">
          <button
            type="button"
            onClick={() => setActiveTab('export')}
            className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold transition-colors ${
              activeTab === 'export'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            ดาวน์โหลดโค้ด &amp; GitHub Actions
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('adb')}
            className={`min-h-[38px] rounded-lg px-3.5 text-xs font-semibold transition-colors ${
              activeTab === 'adb'
                ? 'bg-amber-500 text-slate-950'
                : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            วิธีติดตั้งลง Android Auto
          </button>
        </div>
      </div>

      {activeTab === 'export' ? (
        <div className="space-y-6">
          {/* Configuration & Download Bar */}
          <div className="grid gap-4 rounded-2xl border border-white/10 bg-[#111622] p-5 lg:grid-cols-[1fr_1fr_auto] lg:items-end">
            <div>
              <label
                htmlFor="android-app-name"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                ชื่อแอปพลิเคชัน (App Name)
              </label>
              <input
                id="android-app-name"
                type="text"
                value={appName}
                onChange={(e) => setAppName(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/10 bg-[#07090F] px-3.5 text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="android-pkg-name"
                className="mb-1.5 block text-xs font-medium text-slate-300"
              >
                Package ID (Android Application ID)
              </label>
              <input
                id="android-pkg-name"
                type="text"
                value={packageName}
                onChange={(e) => setPackageName(e.target.value)}
                className="h-11 w-full rounded-xl border border-white/10 bg-[#07090F] px-3.5 font-mono text-sm text-slate-100 focus:border-amber-500 focus:outline-none"
              />
            </div>

            <button
              type="button"
              disabled={isDownloading}
              onClick={handleDownloadZip}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-amber-500 px-5 text-sm font-bold text-slate-950 transition-colors hover:bg-amber-400 disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              {downloadDone ? (
                <>
                  <PackageCheck className="h-4 w-4" />
                  <span>ดาวน์โหลด .ZIP สำเร็จ</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>
                    {isDownloading ? 'กำลังแพ็กไฟล์...' : 'ดาวน์โหลดโปรเจกต์ Android (.zip)'}
                  </span>
                </>
              )}
            </button>
          </div>

          {/* 3-Step GitHub Actions Guide */}
          <div className="grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-white/10 bg-[#111622] p-4 space-y-2">
              <div className="flex items-center gap-2 text-amber-400">
                <Download className="h-4 w-4" />
                <span className="font-display text-sm font-semibold">
                  01. ดาวน์โหลดและแตกไฟล์ .zip
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-400">
                กดปุ่มดาวน์โหลดด้านบนแล้วแตกไฟล์ออกมา ข้างในจะมีโค้ด Kotlin, Gradle และไฟล์ .github/workflows/build-apk.yml ครบชุด
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111622] p-4 space-y-2">
              <div className="flex items-center gap-2 text-amber-400">
                <FolderGit2 className="h-4 w-4" />
                <span className="font-display text-sm font-semibold">
                  02. อัปโหลดขึ้น GitHub Repo
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-400">
                สร้าง Repository ใหม่บน GitHub แล้วอัปโหลดไฟล์ทั้งหมดขึ้นไป (ตรวจสอบว่ามีโฟลเดอร์ .github/workflows/build-apk.yml ติดไปด้วย)
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#111622] p-4 space-y-2">
              <div className="flex items-center gap-2 text-emerald-400">
                <Smartphone className="h-4 w-4" />
                <span className="font-display text-sm font-semibold">
                  03. รับไฟล์ .APK ในแท็บ Actions
                </span>
              </div>
              <p className="text-xs leading-relaxed text-slate-400">
                เปิดแท็บ Actions บน GitHub รอ Build ~2-3 นาที แล้วโหลดไฟล์ sun-browser-debug-apk จากส่วน Artifacts ไปลงมือถือได้เลย
              </p>
            </div>
          </div>

          {/* Code Explorer: File Tree + Viewer */}
          <div className="grid overflow-hidden rounded-2xl border border-white/10 bg-[#111622] lg:grid-cols-[300px_minmax(0,1fr)]">
            {/* File List */}
            <aside className="border-b border-white/10 bg-[#0A0E17] p-3 lg:border-b-0 lg:border-r">
              <div className="mb-2 flex items-center justify-between px-2 py-1 text-xs font-medium text-slate-400">
                <span>ไฟล์ทั้งหมดในโปรเจกต์</span>
                <span className="font-mono">{files.length}</span>
              </div>
              <div className="max-h-[460px] space-y-1 overflow-y-auto sun-scroll">
                {files.map((file) => {
                  const isSelected = file.path === activeFile.path;
                  return (
                    <button
                      key={file.path}
                      type="button"
                      onClick={() => setSelectedPath(file.path)}
                      className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left font-mono text-[11px] transition-colors ${
                        isSelected
                          ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          : 'text-slate-400 hover:bg-white/5 hover:text-slate-200 border border-transparent'
                      }`}
                    >
                      <FileCode2 className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{file.path}</span>
                    </button>
                  );
                })}
              </div>
            </aside>

            {/* File Content Viewer */}
            <div className="flex min-w-0 flex-col bg-[#07090F]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-[#0A0E17] px-4 py-3">
                <div className="min-w-0">
                  <div className="truncate font-mono text-xs font-semibold text-amber-300">
                    {activeFile.path}
                  </div>
                  <div className="truncate text-[11px] text-slate-400">
                    {activeFile.summary}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleCopyFile}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/10 bg-[#111622] px-3 text-xs font-medium text-slate-200 hover:border-amber-500/40 shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>คัดลอกแล้ว</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>คัดลอกโค้ด</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="max-h-[460px] flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed text-slate-200 sun-scroll">
                <code>{activeFile.content}</code>
              </pre>
            </div>
          </div>

          {/* Quick Terminal Tip for Git Upload */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-[#111622] px-5 py-3.5 text-xs text-slate-300">
            <div className="flex items-center gap-2.5">
              <Terminal className="h-4 w-4 text-emerald-400 shrink-0" />
              <span>
                เคล็ดลับ: หากอัปโหลดผ่านหน้าเว็บ GitHub โปรดใช้คำสั่ง git push หรือ Upload folders เพื่อให้โฟลเดอร์{' '}
                <code className="font-mono text-amber-300">.github/workflows/build-apk.yml</code>{' '}
                ถูกอัปโหลดขึ้นไปครบด้วย
              </span>
            </div>
          </div>
        </div>
      ) : (
        <DeveloperSetupGuide />
      )}
    </div>
  );
}
