import { useState } from 'react';
import { Check, Copy, Smartphone, Car, Terminal, ShieldCheck } from 'lucide-react';

const ADB_COMMAND = 'adb install -i "com.android.vending" -r sun-browser.apk';

const MANIFEST_SNIPPET = `<uses-permission android:name="androidx.car.app.NAVIGATION_TEMPLATES" />
<uses-permission android:name="androidx.car.app.ACCESS_SURFACE" />

<service
    android:name=".car.SunCarAppService"
    android:exported="true">
    <intent-filter>
        <action android:name="androidx.car.app.CarAppService" />
        <category android:name="androidx.car.app.category.NAVIGATION" />
    </intent-filter>
</service>`;

export function DeveloperSetupGuide() {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [checkedSteps, setCheckedSteps] = useState<Record<number, boolean>>({});

  const copyText = (id: string, text: string) => {
    navigator.clipboard?.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const toggleStep = (stepNumber: number) => {
    setCheckedSteps((prev) => ({ ...prev, [stepNumber]: !prev[stepNumber] }));
  };

  const steps = [
    {
      num: 1,
      icon: <Smartphone className="h-5 w-5 text-amber-400" />,
      title: 'เปิดโหมดนักพัฒนาบนมือถือ Android (Android 14 / 15)',
      detail:
        'ไปที่ ตั้งค่า (Settings) > เกี่ยวกับโทรศัพท์ (About Phone) > แตะที่ "หมายเลขบิลด์" (Build number) ติดต่อกัน 7 ครั้ง และอนุญาต Restricted Settings ในข้อมูลแอป Sun Browser หากระบบถาม',
    },
    {
      num: 2,
      icon: <Car className="h-5 w-5 text-amber-400" />,
      title: 'เปิด Unknown Sources ในตั้งค่า Android Auto',
      detail:
        'เปิดหน้าตั้งค่า Android Auto บนมือถือ เลื่อนลงล่างสุดแล้วแตะคำว่า "เวอร์ชัน" (Version) ติดต่อกัน 10 ครั้ง จนขึ้นคำถามเปิด Developer Settings จากนั้นกดจุด 3 จุดมุมขวาบน > Developer settings > ติ๊กถูกช่อง "Unknown sources"',
    },
    {
      num: 3,
      icon: <Terminal className="h-5 w-5 text-emerald-400" />,
      title: 'ติดตั้งไฟล์ APK แบบระบุตัวติดตั้ง Play Store (เพื่อให้ไอคอนขึ้นใน Customize Launcher)',
      detail:
        'Android Auto บน Android 11–15 จะซ่อนแอปที่ลงเองจากไฟล์ APK ทั่วไป แม้ติ๊ก Unknown sources แล้วก็ตาม ต้องติดตั้งผ่าน ADB ด้วย -i "com.android.vending" (หรือใช้แอป KingInstaller บนมือถือ) จากนั้น Force Stop และล้างแคช Android Auto เพื่อให้อัปเดตไอคอนในหน้าปรับแต่ง Launcher',
    },
    {
      num: 4,
      icon: <ShieldCheck className="h-5 w-5 text-emerald-400" />,
      title: 'ใช้ CarAppService (NAVIGATION) + SurfaceCallback + Presentation เพื่อฉาย WebView ขึ้นจอรถ',
      detail:
        'MediaBrowserService แสดงได้เฉพาะหน้าปกเพลงสีเทาและปุ่มเล่นเสียงเท่านั้น ตัวแอปจึงใช้ NavigationTemplate + VirtualDisplay + Presentation เพื่อส่งภาพ WebView ของ YouTube และ TikTok ขึ้นจอรถโดยตรง โดยต้องติดตั้งผ่าน KingInstaller หรือ adb install -i "com.android.vending" เพื่อให้ไอคอนแสดงใน Android Auto',
    },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-8 py-2">
      <div className="border-b border-white/10 pb-5">
        <h1 className="font-display text-2xl font-bold text-slate-100" style={{ textWrap: 'balance' }}>
          แนวทางนำ Sun Browser เข้าสู่ระบบ Android Auto (โหมดใช้งานส่วนตัว)
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-400">
          สรุปขั้นตอนจริงสำหรับการเปิดใช้งานแอปส่วนตัวผ่าน Android Auto Developer Settings
          เพื่อให้ Sun Browser แสดงผลบนหน้าจอรถยนต์ได้อย่างถูกต้องบน Android 14 และ Android 15
        </p>
      </div>

      {/* Checklist Cards */}
      <div className="divide-y divide-white/10 rounded-2xl border border-white/10 bg-[#111622]">
        {steps.map((step) => {
          const done = !!checkedSteps[step.num];
          return (
            <div key={step.num} className="flex items-start gap-4 p-5">
              <button
                type="button"
                onClick={() => toggleStep(step.num)}
                aria-label={`ทำเครื่องหมายขั้นตอนที่ ${step.num}`}
                className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                  done
                    ? 'border-emerald-500 bg-emerald-500 text-slate-950'
                    : 'border-white/20 bg-[#07090F] text-transparent hover:border-amber-400'
                }`}
              >
                <Check className="h-4 w-4 stroke-[3]" />
              </button>

              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center gap-2.5">
                  {step.icon}
                  <h2 className="font-display text-base font-semibold text-slate-100">
                    {String(step.num).padStart(2, '0')}. {step.title}
                  </h2>
                </div>
                <p className="text-sm leading-relaxed text-slate-400">{step.detail}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* ADB & Manifest Reference */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-[#111622] p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-slate-100">
              คำสั่งติดตั้งผ่าน ADB
            </h3>
            <button
              type="button"
              onClick={() => copyText('adb', ADB_COMMAND)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/10 bg-[#07090F] px-3 text-xs font-medium text-amber-300 hover:border-amber-500/40"
            >
              {copiedId === 'adb' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>คัดลอกแล้ว</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>คัดลอกคำสั่ง</span>
                </>
              )}
            </button>
          </div>
          <pre className="overflow-x-auto rounded-xl border border-white/10 bg-[#07090F] p-3.5 font-mono text-xs text-emerald-300">
            {ADB_COMMAND}
          </pre>
          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            หลังติดตั้งครั้งแรก ให้ล้างแคชของแอป Android Auto แล้วเชื่อมต่อกับจอรถหรือโปรแกรม Desktop Head Unit (DHU) เพื่อทดสอบ
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#111622] p-5">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-display text-sm font-semibold text-slate-100">
              โครงสร้าง AndroidManifest สำหรับ Navigation Surface WebView
            </h3>
            <button
              type="button"
              onClick={() => copyText('manifest', MANIFEST_SNIPPET)}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-white/10 bg-[#07090F] px-3 text-xs font-medium text-amber-300 hover:border-amber-500/40"
            >
              {copiedId === 'manifest' ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  <span>คัดลอกแล้ว</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>คัดลอก XML</span>
                </>
              )}
            </button>
          </div>
          <pre className="overflow-x-auto rounded-xl border border-white/10 bg-[#07090F] p-3.5 font-mono text-[11px] leading-relaxed text-amber-200">
            {MANIFEST_SNIPPET}
          </pre>
        </div>
      </div>

      {/* Next Step: How to Compile into APK */}
      <div className="rounded-2xl border border-amber-500/30 bg-[#111622] p-6 space-y-4">
        <div>
          <h2 className="font-display text-lg font-bold text-amber-300">
            ขั้นตอนต่อไปในการทำเป็นไฟล์ .APK จริง
          </h2>
          <p className="mt-1 text-sm text-slate-400">
            เมื่อหน้าตา UI ลงตัวแล้ว ขั้นตอนเปลี่ยนโปรเจกต์ให้กลายเป็นไฟล์ติดตั้งบนมือถือ Android มี 3 ขั้นหลักครับ
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3 text-sm">
          <div className="rounded-xl border border-white/10 bg-[#07090F] p-4 space-y-1.5">
            <div className="font-display font-semibold text-slate-100">
              01. สร้างชุดโค้ด Kotlin + WebView
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              สร้างไฟล์โปรเจกต์ Android (MainActivity, AdBlockerEngine ผ่าน shouldInterceptRequest, QuotaSaver และ SunMediaBrowserService) พร้อมไฟล์ build.gradle.kts
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#07090F] p-4 space-y-1.5">
            <div className="font-display font-semibold text-slate-100">
              02. คอมไพล์ออกเป็นไฟล์ .APK
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              เปิดโฟลเดอร์ใน Android Studio แล้วกด Build &gt; Build APK(s) หรืออัปโหลดขึ้น GitHub เพื่อใช้ GitHub Actions รัน ./gradlew assembleDebug ฟรีบนคลาวด์
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#07090F] p-4 space-y-1.5">
            <div className="font-display font-semibold text-slate-100">
              03. ติดตั้งลงมือถือและขึ้นจอรถ
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              ติดตั้ง APK ผ่านคำสั่ง adb install -i "com.android.vending" และเปิด Unknown Sources ใน Android Auto Developer Settings
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
