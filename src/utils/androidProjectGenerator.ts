import JSZip from 'jszip';
import { FavoriteItem, SunBrowserSettings } from '../types/browser';

export interface GeneratedProjectFile {
  path: string;
  language: 'kotlin' | 'xml' | 'yaml' | 'gradle' | 'markdown' | 'properties';
  summary: string;
  content: string;
}

export interface AndroidProjectOptions {
  appName: string;
  packageName: string;
  favorites: FavoriteItem[];
  settings: SunBrowserSettings;
}

function sanitizePackageName(pkg: string): string {
  const cleaned = pkg
    .toLowerCase()
    .replace(/[^a-z0-9.]/g, '')
    .replace(/\.+/g, '.')
    .replace(/^\.|\.$/g, '');
  return cleaned.includes('.') ? cleaned : 'com.sunbrowser.app';
}

function escapeKotlinString(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/"/g, '\\"').replace(/\$/g, '\\$');
}

export function generateAndroidProjectFiles(
  options: AndroidProjectOptions
): GeneratedProjectFile[] {
  const appName = options.appName.trim() || 'Sun Browser';
  const packageName = sanitizePackageName(options.packageName || 'com.sunbrowser.app');
  const packagePath = packageName.replace(/\./g, '/');

  const favoritesListKotlin = options.favorites
    .map(
      (f) =>
        `        FavoriteSite("${escapeKotlinString(f.title)}", "${escapeKotlinString(
          f.subtitle
        )}", "${escapeKotlinString(f.url)}", "${escapeKotlinString(
          f.monogram
        )}", "${escapeKotlinString(f.accentHex)}", ${f.pinnedToCar})`
    )
    .join(',\n');

  const quotaTierKotlin =
    options.settings.quotaTier === 'ultra_text'
      ? 'QuotaTier.ULTRA_TEXT'
      : options.settings.quotaTier === 'balanced'
      ? 'QuotaTier.BALANCED'
      : 'QuotaTier.NORMAL';

  const files: GeneratedProjectFile[] = [
    {
      path: '.github/workflows/build-apk.yml',
      language: 'yaml',
      summary: 'GitHub Actions workflow สำหรับคอมไพล์ sun-browser-debug.apk ออนไลน์อัตโนมัติ',
      content: `name: Build Sun Browser APK

on:
  push:
    branches: [ "main", "master" ]
  workflow_dispatch:

jobs:
  build-apk:
    runs-on: ubuntu-latest

    steps:
      - name: Checkout source code
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'

      - name: Accept Android SDK Licenses & Prepare SDK 35
        shell: bash
        run: |
          SDK_DIR="\${ANDROID_HOME:-\${ANDROID_SDK_ROOT:-/usr/local/lib/android/sdk}}"
          echo "ANDROID_HOME=$SDK_DIR" >> "$GITHUB_ENV"
          echo "ANDROID_SDK_ROOT=$SDK_DIR" >> "$GITHUB_ENV"

          SDKMANAGER="$SDK_DIR/cmdline-tools/latest/bin/sdkmanager"
          if [ ! -x "$SDKMANAGER" ]; then
            SDKMANAGER="$(find "$SDK_DIR/cmdline-tools" -name sdkmanager -type f 2>/dev/null | head -n 1 || true)"
          fi

          echo "Using sdkmanager: $SDKMANAGER"
          set +o pipefail
          yes | "$SDKMANAGER" --sdk_root="$SDK_DIR" --licenses >/dev/null 2>&1 || true
          yes | "$SDKMANAGER" --sdk_root="$SDK_DIR" --install "platforms;android-35" "build-tools;35.0.0" "platform-tools"

      - name: Set up Gradle
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.9'

      - name: Build Debug APK
        run: gradle assembleDebug --no-daemon --stacktrace

      - name: Upload Sun Browser APK
        uses: actions/upload-artifact@v4
        with:
          name: sun-browser-debug-apk
          path: app/build/outputs/apk/debug/app-debug.apk
          if-no-files-found: error
`,
    },
    {
      path: 'settings.gradle.kts',
      language: 'gradle',
      summary: 'การตั้งค่า Gradle Repositories และโมดูล :app',
      content: `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "SunBrowser"
include(":app")
`,
    },
    {
      path: 'build.gradle.kts',
      language: 'gradle',
      summary: 'Root Gradle build plugins สำหรับ Android และ Kotlin',
      content: `plugins {
    id("com.android.application") version "8.7.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
}
`,
    },
    {
      path: 'gradle.properties',
      language: 'properties',
      summary: 'ตั้งค่าหน่วยความจำ JVM และ AndroidX',
      content: `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,
    },
    {
      path: 'app/build.gradle.kts',
      language: 'gradle',
      summary: 'Dependencies สำหรับ Android WebView, Material UI และ Android Auto CarAppService (Surface Projection)',
      content: `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "${packageName}"
    compileSdk = 35

    defaultConfig {
        applicationId = "${packageName}"
        minSdk = 26
        targetSdk = 35
        versionCode = 4
        versionName = "1.0.3"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
    implementation("androidx.activity:activity-ktx:1.9.3")
    implementation("androidx.car.app:app:1.7.0")
    implementation("androidx.car.app:app-projected:1.7.0")
}
`,
    },
    {
      path: 'app/proguard-rules.pro',
      language: 'properties',
      summary: 'กฎ ProGuard พื้นฐาน',
      content: `-keep class ${packageName}.car.** { *; }
`,
    },
    {
      path: 'app/src/main/AndroidManifest.xml',
      language: 'xml',
      summary: 'ประกาศสิทธิ์ Internet, Surface และลงทะเบียน SunCarAppService (NAVIGATION) สำหรับฉาย WebView ขึ้นจอรถ',
      content: `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="androidx.car.app.NAVIGATION_TEMPLATES" />
    <uses-permission android:name="androidx.car.app.ACCESS_SURFACE" />

    <uses-feature
        android:name="android.hardware.type.automotive"
        android:required="false" />

    <application
        android:allowBackup="true"
        android:icon="@drawable/ic_sun_launcher"
        android:label="@string/app_name"
        android:roundIcon="@drawable/ic_sun_launcher"
        android:supportsRtl="true"
        android:theme="@style/Theme.SunBrowser"
        android:usesCleartextTraffic="true">

        <meta-data
            android:name="com.google.android.gms.car.application"
            android:resource="@xml/automotive_app_desc" />

        <meta-data
            android:name="androidx.car.app.minCarAppApiLevel"
            android:value="1" />

        <activity
            android:name=".MainActivity"
            android:configChanges="orientation|screenSize|keyboardHidden"
            android:exported="true"
            android:launchMode="singleTop">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
            <intent-filter>
                <action android:name="android.intent.action.VIEW" />
                <category android:name="android.intent.category.DEFAULT" />
                <category android:name="android.intent.category.BROWSABLE" />
                <data android:scheme="http" />
                <data android:scheme="https" />
            </intent-filter>
        </activity>

        <service
            android:name=".car.SunCarAppService"
            android:exported="true">
            <intent-filter>
                <action android:name="androidx.car.app.CarAppService" />
                <category android:name="androidx.car.app.category.NAVIGATION" />
            </intent-filter>
        </service>
    </application>

</manifest>
`,
    },
    {
      path: 'app/src/main/res/xml/automotive_app_desc.xml',
      language: 'xml',
      summary: 'ไฟล์กำหนดคุณสมบัติ Template ให้ CarAppService ฉาย WebView ผ่าน Navigation Surface',
      content: `<?xml version="1.0" encoding="utf-8"?>
<automotiveApp>
    <uses name="template" />
</automotiveApp>
`,
    },
    {
      path: 'app/src/main/res/values/strings.xml',
      language: 'xml',
      summary: 'ชื่อแอปและข้อความระบบ',
      content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">${appName}</string>
</resources>
`,
    },
    {
      path: 'app/src/main/res/values/themes.xml',
      language: 'xml',
      summary: 'ธีม Material Dark OLED พื้นหลังดำสนิทตัดสีส้มทอง Sun Amber',
      content: `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.SunBrowser" parent="Theme.Material3.Dark.NoActionBar">
        <item name="colorPrimary">#F59E0B</item>
        <item name="colorOnPrimary">#07090F</item>
        <item name="android:windowBackground">#07090F</item>
        <item name="android:statusBarColor">#07090F</item>
        <item name="android:navigationBarColor">#0A0E17</item>
    </style>
</resources>
`,
    },
    {
      path: 'app/src/main/res/drawable/ic_sun_launcher.xml',
      language: 'xml',
      summary: 'ไอคอน Sun Browser แบบ Vector สำหรับ Launcher และ Android Auto',
      content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#07090F"
        android:pathData="M0,0h108v108h-108z" />
    <path
        android:fillColor="#F59E0B"
        android:pathData="M54,32a22,22 0 1,0 0,44a22,22 0 1,0 0,-44z" />
    <path
        android:strokeColor="#FBBF24"
        android:strokeWidth="5"
        android:strokeLineCap="round"
        android:pathData="M54,14v10 M54,84v10 M14,54h10 M84,54h10 M26,26l7,7 M75,75l7,7 M82,26l-7,7 M33,75l-7,7" />
</vector>
`,
    },
    {
      path: 'app/src/main/res/drawable/ic_pan_touch.xml',
      language: 'xml',
      summary: 'ไอคอน Pan สำหรับปลดล็อกการสัมผัสหน้าจอ WebView บนรถ',
      content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M12,2L8,6h3v5H6V8l-4,4 4,4v-3h5v5H8l4,4 4,-4h-3v-5h5v3l4,-4 -4,-4v3h-5V6h3z" />
</vector>
`,
    },
    {
      path: 'app/src/main/res/drawable/ic_nav_back.xml',
      language: 'xml',
      summary: 'ไอคอนปุ่มย้อนกลับบนแถบ Android Auto',
      content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M20,11H7.83l5.59,-5.59L12,4l-8,8 8,8 1.41,-1.41L7.83,13H20v-2z" />
</vector>
`,
    },
    {
      path: 'app/src/main/res/drawable/ic_nav_reload.xml',
      language: 'xml',
      summary: 'ไอคอนปุ่มรีเฟรชหน้าเว็บบนแถบ Android Auto',
      content: `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M17.65,6.35A7.958,7.958 0,0 0,12 4c-4.42,0 -7.99,3.58 -7.99,8s3.57,8 7.99,8c3.73,0 6.84,-2.55 7.73,-6h-2.08A5.99,5.99 0,0 1,12 18c-3.31,0 -6,-2.69 -6,-6s2.69,-6 6,-6c1.66,0 3.14,0.69 4.22,1.78L13,11h7V4l-2.35,2.35z" />
</vector>
`,
    },
    {
      path: `app/src/main/java/${packagePath}/BrowserConfig.kt`,
      language: 'kotlin',
      summary: 'ค่าตั้งต้นของ Favorite (YouTube, TikTok) และสถานะ Ad-Block/Quota Saver ที่ซิงก์จากเว็บ',
      content: `package ${packageName}

enum class QuotaTier(val label: String) {
    NORMAL("ปกติ"),
    BALANCED("สมดุล"),
    ULTRA_TEXT("ข้อความล้วน")
}

data class FavoriteSite(
    val title: String,
    val subtitle: String,
    val url: String,
    val monogram: String,
    val accentHex: String,
    val pinnedToCar: Boolean
)

object BrowserConfig {
    @Volatile
    var adBlockEnabled: Boolean = ${options.settings.adBlockEnabled}

    @Volatile
    var quotaTier: QuotaTier = ${quotaTierKotlin}

    @Volatile
    var blockImages: Boolean = ${options.settings.blockImages}

    @Volatile
    var javascriptEnabled: Boolean = ${options.settings.javascriptEnabled}

    @Volatile
    var desktopMode: Boolean = ${options.settings.desktopUserAgent}

    @Volatile
    var adsBlockedCount: Int = 0

    @Volatile
    var savedRequestsCount: Int = 0

    val defaultFavorites: MutableList<FavoriteSite> = mutableListOf(
${favoritesListKotlin}
    )
}
`,
    },
    {
      path: `app/src/main/java/${packagePath}/AdBlockerEngine.kt`,
      language: 'kotlin',
      summary: 'เอนจินดักจับคำขอเครือข่ายผ่าน shouldInterceptRequest เพื่อบล็อกโฆษณาและตัดรูปภาพประหยัดโควต้า',
      content: `package ${packageName}

import android.net.Uri
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import java.io.ByteArrayInputStream
import java.util.Locale

object AdBlockerEngine {

    private val adAndTrackerHosts = setOf(
        "doubleclick.net",
        "googlesyndication.com",
        "googleadservices.com",
        "adservice.google.com",
        "pagead2.googlesyndication.com",
        "analytics.google.com",
        "google-analytics.com",
        "googletagmanager.com",
        "ads.youtube.com",
        "adnxs.com",
        "taboola.com",
        "outbrain.com",
        "criteo.com",
        "facebook.net",
        "connect.facebook.net",
        "ads.tiktok.com",
        "scorecardresearch.com",
        "pubmatic.com",
        "rubiconproject.com"
    )

    private val tiktokCoreDomains = setOf(
        "tiktok.com",
        "tiktokv.com",
        "tiktokcdn.com",
        "ttwstatic.com",
        "byteoversea.com",
        "ibytedtos.com"
    )

    private val heavyImageExtensions = setOf(
        ".jpg", ".jpeg", ".png", ".gif", ".webp", ".avif", ".svg", ".ico"
    )

    private val heavyFontAndMediaExtensions = setOf(
        ".woff", ".woff2", ".ttf", ".otf"
    )

    fun interceptRequest(request: WebResourceRequest): WebResourceResponse? {
        val uri = request.url ?: return null
        val host = uri.host?.lowercase(Locale.US) ?: return null
        val path = uri.path?.lowercase(Locale.US).orEmpty()

        if (BrowserConfig.adBlockEnabled && isAdOrTrackerHost(host, uri)) {
            BrowserConfig.adsBlockedCount++
            return emptyResponse()
        }

        val tier = BrowserConfig.quotaTier
        val shouldBlockImages = BrowserConfig.blockImages || tier == QuotaTier.ULTRA_TEXT

        if (shouldBlockImages && heavyImageExtensions.any { path.endsWith(it) }) {
            BrowserConfig.savedRequestsCount++
            return emptyResponse()
        }

        if (tier == QuotaTier.ULTRA_TEXT && heavyFontAndMediaExtensions.any { path.endsWith(it) }) {
            BrowserConfig.savedRequestsCount++
            return emptyResponse()
        }

        val isTikTokCore = tiktokCoreDomains.any { domain -> host == domain || host.endsWith(".$domain") }
        if (!isTikTokCore && tier == QuotaTier.BALANCED && (host.contains("telemetry") || host.contains("metrics"))) {
            BrowserConfig.savedRequestsCount++
            return emptyResponse()
        }

        return null
    }

    private fun isAdOrTrackerHost(host: String, uri: Uri): Boolean {
        if (adAndTrackerHosts.any { domain -> host == domain || host.endsWith(".$domain") }) {
            return true
        }
        val full = uri.toString().lowercase(Locale.US)
        return full.contains("/pagead/") || full.contains("doubleclick") || full.contains("ad_break")
    }

    private fun emptyResponse(): WebResourceResponse {
        return WebResourceResponse(
            "text/plain",
            "utf-8",
            200,
            "OK",
            mapOf("Access-Control-Allow-Origin" to "*"),
            ByteArrayInputStream(ByteArray(0))
        )
    }
}
`,
    },
    {
      path: `app/src/main/java/${packagePath}/MainActivity.kt`,
      language: 'kotlin',
      summary: 'หน้าจอหลักของ Sun Browser บน Android พร้อม WebView, Speed Dial Favorites, แถบมือเดียว และ Quick Options',
      content: `package ${packageName}

import android.annotation.SuppressLint
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.net.Uri
import android.os.Bundle
import android.text.TextUtils
import android.view.Gravity
import android.view.KeyEvent
import android.view.View
import android.view.ViewGroup
import android.view.inputmethod.EditorInfo
import android.webkit.CookieManager
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.Button
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.LinearLayout
import android.widget.ProgressBar
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.app.AppCompatActivity
import com.google.android.material.bottomsheet.BottomSheetDialog
import com.google.android.material.switchmaterial.SwitchMaterial

class MainActivity : AppCompatActivity() {

    private lateinit var urlInput: EditText
    private lateinit var shieldStatusText: TextView
    private lateinit var progressBar: ProgressBar
    private lateinit var webView: WebView
    private lateinit var homeScroll: ScrollView
    private lateinit var favoritesContainer: LinearLayout
    private lateinit var fullscreenContainer: FrameLayout
    private var customView: View? = null
    private var customViewCallback: WebChromeClient.CustomViewCallback? = null

    private val mobileChromeUserAgent =
        "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"
    private val desktopChromeUserAgent =
        "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36"

    private val bgObsidian = Color.parseColor("#07090F")
    private val bgSurface = Color.parseColor("#111622")
    private val bgChrome = Color.parseColor("#0A0E17")
    private val accentAmber = Color.parseColor("#F59E0B")
    private val accentEmerald = Color.parseColor("#10B981")
    private val textPrimary = Color.parseColor("#F1F5F9")
    private val textMuted = Color.parseColor("#94A3B8")

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        buildUi()
        handleIncomingIntent(intent)

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (customView != null) {
                    customViewCallback?.onCustomViewHidden()
                } else if (homeScroll.visibility != View.VISIBLE && webView.canGoBack()) {
                    webView.goBack()
                } else if (homeScroll.visibility != View.VISIBLE) {
                    showHome()
                } else {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                }
            }
        })
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        handleIncomingIntent(intent)
    }

    private fun handleIncomingIntent(intent: Intent?) {
        val targetUrl = intent?.getStringExtra("OPEN_URL") ?: intent?.dataString
        if (!targetUrl.isNullOrBlank()) {
            loadUrl(targetUrl)
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun buildUi() {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(bgObsidian)
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        }

        // Top URL & Shield Bar
        val topBar = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(bgChrome)
            setPadding(dp(12), dp(10), dp(12), dp(8))
        }

        val urlRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }

        val shieldBtn = Button(this).apply {
            text = "Shield"
            textSize = 11f
            setTextColor(accentEmerald)
            setBackgroundColor(bgSurface)
            setPadding(dp(10), 0, dp(10), 0)
            setOnClickListener { showQuickOptionsSheet() }
        }

        urlInput = EditText(this).apply {
            hint = "พิมพ์ URL หรือค้นหา..."
            setHintTextColor(textMuted)
            setTextColor(textPrimary)
            textSize = 13f
            setSingleLine(true)
            imeOptions = EditorInfo.IME_ACTION_GO
            setBackgroundColor(bgSurface)
            setPadding(dp(12), dp(10), dp(12), dp(10))
            layoutParams = LinearLayout.LayoutParams(0, dp(44), 1f).apply {
                marginStart = dp(8)
                marginEnd = dp(8)
            }
            setOnEditorActionListener { _, actionId, event ->
                if (actionId == EditorInfo.IME_ACTION_GO ||
                    (event != null && event.keyCode == KeyEvent.KEYCODE_ENTER)
                ) {
                    loadUrl(text.toString())
                    true
                } else {
                    false
                }
            }
        }

        val reloadBtn = Button(this).apply {
            text = "Go"
            textSize = 12f
            setTextColor(bgObsidian)
            setBackgroundColor(accentAmber)
            setOnClickListener { loadUrl(urlInput.text.toString()) }
        }

        urlRow.addView(shieldBtn)
        urlRow.addView(urlInput)
        urlRow.addView(reloadBtn)

        shieldStatusText = TextView(this).apply {
            textSize = 11f
            setTextColor(accentEmerald)
            setPadding(dp(4), dp(6), dp(4), 0)
        }

        progressBar = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply {
            max = 100
            visibility = View.GONE
            layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(3))
        }

        topBar.addView(urlRow)
        topBar.addView(shieldStatusText)
        topBar.addView(progressBar)

        // Content Frame (Home Speed Dial + WebView)
        val contentFrame = FrameLayout(this).apply {
            layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f)
        }

        webView = WebView(this).apply {
            visibility = View.GONE
            setBackgroundColor(bgObsidian)
            setLayerType(View.LAYER_TYPE_HARDWARE, null)

            CookieManager.getInstance().setAcceptCookie(true)
            CookieManager.getInstance().setAcceptThirdPartyCookies(this, true)

            settings.javaScriptEnabled = BrowserConfig.javascriptEnabled
            settings.domStorageEnabled = true
            settings.databaseEnabled = true
            settings.useWideViewPort = true
            settings.loadWithOverviewMode = true
            settings.javaScriptCanOpenWindowsAutomatically = true
            settings.setSupportMultipleWindows(false)
            settings.mediaPlaybackRequiresUserGesture = false
            settings.mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
            settings.cacheMode = WebSettings.LOAD_DEFAULT
            settings.userAgentString = if (BrowserConfig.desktopMode) desktopChromeUserAgent else mobileChromeUserAgent
            settings.loadsImagesAutomatically = !BrowserConfig.blockImages &&
                BrowserConfig.quotaTier != QuotaTier.ULTRA_TEXT

            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(
                    view: WebView?,
                    request: WebResourceRequest?
                ): Boolean {
                    val uri = request?.url ?: return false
                    val scheme = uri.scheme?.lowercase() ?: return false
                    if (scheme == "http" || scheme == "https") {
                        return false
                    }
                    if (scheme == "intent") {
                        val raw = uri.toString()
                        val marker = "S.browser_fallback_url="
                        val idx = raw.indexOf(marker)
                        if (idx != -1) {
                            val encoded = raw.substring(idx + marker.length).substringBefore(";")
                            val fallback = Uri.decode(encoded)
                            if (fallback.startsWith("http://") || fallback.startsWith("https://")) {
                                view?.loadUrl(fallback)
                            }
                        }
                    }
                    return true
                }

                override fun shouldInterceptRequest(
                    view: WebView?,
                    request: WebResourceRequest?
                ): WebResourceResponse? {
                    if (request == null) return null
                    val intercepted = AdBlockerEngine.interceptRequest(request)
                    if (intercepted != null) {
                        runOnUiThread { updateStatusLine() }
                    }
                    return intercepted
                }

                override fun onPageFinished(view: WebView?, url: String?) {
                    super.onPageFinished(view, url)
                    if (!url.isNullOrBlank()) {
                        urlInput.setText(url)
                    }
                    CookieManager.getInstance().flush()
                    updateStatusLine()
                }

                override fun onReceivedError(
                    view: WebView?,
                    request: WebResourceRequest?,
                    error: WebResourceError?
                ) {
                    super.onReceivedError(view, request, error)
                    if (request?.isForMainFrame == true) {
                        shieldStatusText.text = "โหลดหน้าไม่สำเร็จ: \${error?.description ?: "Network error"}"
                    }
                }
            }

            webChromeClient = object : WebChromeClient() {
                override fun onProgressChanged(view: WebView?, newProgress: Int) {
                    progressBar.progress = newProgress
                    progressBar.visibility = if (newProgress in 1..99) View.VISIBLE else View.GONE
                }

                override fun onShowCustomView(view: View?, callback: CustomViewCallback?) {
                    if (view == null || customView != null) {
                        callback?.onCustomViewHidden()
                        return
                    }
                    customView = view
                    customViewCallback = callback
                    fullscreenContainer.addView(view)
                    fullscreenContainer.visibility = View.VISIBLE
                }

                override fun onHideCustomView() {
                    customView?.let { fullscreenContainer.removeView(it) }
                    customView = null
                    customViewCallback = null
                    fullscreenContainer.visibility = View.GONE
                }
            }
        }

        homeScroll = ScrollView(this).apply {
            setBackgroundColor(bgObsidian)
            setPadding(dp(16), dp(20), dp(16), dp(20))
        }

        val homeBody = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
        }

        val titleView = TextView(this).apply {
            text = "${appName}"
            textSize = 22f
            typeface = Typeface.DEFAULT_BOLD
            setTextColor(accentAmber)
        }

        val subtitleView = TextView(this).apply {
            text = "ส่วนตัว · บล็อกโฆษณา · โหมดประหยัดโควต้า"
            textSize = 12f
            setTextColor(textMuted)
            setPadding(0, dp(4), 0, dp(18))
        }

        val favHeader = TextView(this).apply {
            text = "Favorite ลัด"
            textSize = 14f
            typeface = Typeface.DEFAULT_BOLD
            setTextColor(textPrimary)
            setPadding(0, 0, 0, dp(10))
        }

        favoritesContainer = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
        }

        homeBody.addView(titleView)
        homeBody.addView(subtitleView)
        homeBody.addView(favHeader)
        homeBody.addView(favoritesContainer)
        homeScroll.addView(homeBody)

        contentFrame.addView(webView)
        contentFrame.addView(homeScroll)

        // Bottom 1-Handed Thumb Navigation Bar
        val bottomBar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            setBackgroundColor(bgChrome)
            setPadding(dp(6), dp(6), dp(6), dp(8))
            gravity = Gravity.CENTER_VERTICAL
        }

        bottomBar.addView(createNavButton("ย้อนกลับ", false) {
            if (homeScroll.visibility != View.VISIBLE && webView.canGoBack()) {
                webView.goBack()
            } else {
                showHome()
            }
        })
        bottomBar.addView(createNavButton("ถัดไป", false) {
            if (webView.canGoForward()) webView.goForward()
        })
        bottomBar.addView(createNavButton("Quick", true) {
            showQuickOptionsSheet()
        })
        bottomBar.addView(createNavButton("Favorite", false) {
            showFavoritesSheet()
        })
        bottomBar.addView(createNavButton("หน้าแรก", false) {
            showHome()
        })

        fullscreenContainer = FrameLayout(this).apply {
            setBackgroundColor(Color.BLACK)
            visibility = View.GONE
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        }

        val outerFrame = FrameLayout(this).apply {
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        }

        root.addView(topBar)
        root.addView(contentFrame)
        root.addView(bottomBar)
        outerFrame.addView(root)
        outerFrame.addView(fullscreenContainer)
        setContentView(outerFrame)

        renderHomeFavorites()
        updateStatusLine()
    }

    private fun createNavButton(label: String, isPrimary: Boolean, onClick: () -> Unit): Button {
        return Button(this).apply {
            text = label
            textSize = 11f
            isAllCaps = false
            setTextColor(if (isPrimary) bgObsidian else textPrimary)
            setBackgroundColor(if (isPrimary) accentAmber else bgChrome)
            layoutParams = LinearLayout.LayoutParams(0, dp(48), 1f).apply {
                marginStart = dp(3)
                marginEnd = dp(3)
            }
            setOnClickListener { onClick() }
        }
    }

    private fun renderHomeFavorites() {
        favoritesContainer.removeAllViews()
        for (fav in BrowserConfig.defaultFavorites) {
            val card = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL
                gravity = Gravity.CENTER_VERTICAL
                setPadding(dp(14), dp(14), dp(14), dp(14))
                background = GradientDrawable().apply {
                    setColor(bgSurface)
                    cornerRadius = dp(14).toFloat()
                    setStroke(1, Color.parseColor("#1E293B"))
                }
                layoutParams = LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    ViewGroup.LayoutParams.WRAP_CONTENT
                ).apply {
                    bottomMargin = dp(10)
                }
                setOnClickListener { loadUrl(fav.url) }
            }

            val badge = TextView(this).apply {
                text = fav.monogram
                textSize = 13f
                typeface = Typeface.DEFAULT_BOLD
                gravity = Gravity.CENTER
                setTextColor(bgObsidian)
                background = GradientDrawable().apply {
                    setColor(Color.parseColor(fav.accentHex))
                    cornerRadius = dp(10).toFloat()
                }
                layoutParams = LinearLayout.LayoutParams(dp(42), dp(42))
            }

            val textCol = LinearLayout(this).apply {
                orientation = LinearLayout.VERTICAL
                layoutParams = LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f).apply {
                    marginStart = dp(12)
                }
            }

            val title = TextView(this).apply {
                text = fav.title
                textSize = 15f
                typeface = Typeface.DEFAULT_BOLD
                setTextColor(textPrimary)
                maxLines = 1
                ellipsize = TextUtils.TruncateAt.END
            }

            val sub = TextView(this).apply {
                text = fav.subtitle
                textSize = 12f
                setTextColor(textMuted)
                maxLines = 1
                ellipsize = TextUtils.TruncateAt.END
            }

            textCol.addView(title)
            textCol.addView(sub)
            card.addView(badge)
            card.addView(textCol)
            favoritesContainer.addView(card)
        }
    }

    private fun loadUrl(raw: String) {
        val trimmed = raw.trim()
        if (trimmed.isEmpty()) return
        val target = when {
            trimmed.startsWith("http://") || trimmed.startsWith("https://") -> trimmed
            trimmed.contains(".") -> "https://$trimmed"
            else -> "https://www.google.com/search?q=\${android.net.Uri.encode(trimmed)}"
        }
        homeScroll.visibility = View.GONE
        webView.visibility = View.VISIBLE
        urlInput.setText(target)
        applyWebSettings()
        webView.loadUrl(target)
    }

    private fun showHome() {
        webView.visibility = View.GONE
        homeScroll.visibility = View.VISIBLE
        urlInput.setText("")
        renderHomeFavorites()
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun applyWebSettings() {
        val ws = webView.settings
        ws.javaScriptEnabled = BrowserConfig.javascriptEnabled
        ws.domStorageEnabled = true
        ws.databaseEnabled = true
        val hideImages = BrowserConfig.blockImages || BrowserConfig.quotaTier == QuotaTier.ULTRA_TEXT
        ws.loadsImagesAutomatically = !hideImages
        ws.blockNetworkImage = hideImages
        ws.userAgentString = if (BrowserConfig.desktopMode) {
            desktopChromeUserAgent
        } else {
            mobileChromeUserAgent
        }
        updateStatusLine()
    }

    private fun updateStatusLine() {
        val shield = if (BrowserConfig.adBlockEnabled) "Shield เปิด" else "Shield ปิด"
        shieldStatusText.text =
            "$shield · \${BrowserConfig.quotaTier.label} · บล็อก \${BrowserConfig.adsBlockedCount} · ประหยัด \${BrowserConfig.savedRequestsCount}"
    }

    private fun showQuickOptionsSheet() {
        val dialog = BottomSheetDialog(this)
        val sheet = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(bgSurface)
            setPadding(dp(18), dp(18), dp(18), dp(22))
        }

        val header = TextView(this).apply {
            text = "Quick Options"
            textSize = 18f
            typeface = Typeface.DEFAULT_BOLD
            setTextColor(accentAmber)
            setPadding(0, 0, 0, dp(12))
        }
        sheet.addView(header)

        // 3-Tier Quota Saver Buttons
        val quotaRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            setPadding(0, 0, 0, dp(14))
        }
        for (tier in QuotaTier.entries) {
            val active = BrowserConfig.quotaTier == tier
            val btn = Button(this).apply {
                text = tier.label
                textSize = 12f
                isAllCaps = false
                setTextColor(if (active) bgObsidian else textPrimary)
                setBackgroundColor(if (active) accentAmber else bgChrome)
                layoutParams = LinearLayout.LayoutParams(0, dp(42), 1f).apply {
                    marginEnd = dp(6)
                }
                setOnClickListener {
                    BrowserConfig.quotaTier = tier
                    applyWebSettings()
                    if (webView.visibility == View.VISIBLE) webView.reload()
                    dialog.dismiss()
                }
            }
            quotaRow.addView(btn)
        }
        sheet.addView(quotaRow)

        sheet.addView(createSwitchRow("บล็อกโฆษณาและตัวติดตาม", BrowserConfig.adBlockEnabled) { checked ->
            BrowserConfig.adBlockEnabled = checked
            updateStatusLine()
            if (webView.visibility == View.VISIBLE) webView.reload()
        })

        sheet.addView(createSwitchRow("ปิดโหลดรูปภาพ (Block Images)", BrowserConfig.blockImages) { checked ->
            BrowserConfig.blockImages = checked
            applyWebSettings()
            if (webView.visibility == View.VISIBLE) webView.reload()
        })

        sheet.addView(createSwitchRow("เปิดใช้งาน JavaScript", BrowserConfig.javascriptEnabled) { checked ->
            BrowserConfig.javascriptEnabled = checked
            applyWebSettings()
            if (webView.visibility == View.VISIBLE) webView.reload()
        })

        sheet.addView(createSwitchRow("โหมดเดสก์ท็อป (Desktop UA)", BrowserConfig.desktopMode) { checked ->
            BrowserConfig.desktopMode = checked
            applyWebSettings()
            if (webView.visibility == View.VISIBLE) webView.reload()
        })

        val clearBtn = Button(this).apply {
            text = "ล้างแคชและรีเซ็ตตัวนับ"
            isAllCaps = false
            setTextColor(textPrimary)
            setBackgroundColor(bgChrome)
            setOnClickListener {
                webView.clearCache(true)
                BrowserConfig.adsBlockedCount = 0
                BrowserConfig.savedRequestsCount = 0
                updateStatusLine()
                Toast.makeText(this@MainActivity, "ล้างแคชแล้ว", Toast.LENGTH_SHORT).show()
                dialog.dismiss()
            }
        }
        sheet.addView(clearBtn)

        dialog.setContentView(sheet)
        dialog.show()
    }

    private fun showFavoritesSheet() {
        val dialog = BottomSheetDialog(this)
        val sheet = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(bgSurface)
            setPadding(dp(18), dp(18), dp(18), dp(22))
        }

        val header = TextView(this).apply {
            text = "Favorites"
            textSize = 18f
            typeface = Typeface.DEFAULT_BOLD
            setTextColor(accentAmber)
            setPadding(0, 0, 0, dp(12))
        }
        sheet.addView(header)

        for (fav in BrowserConfig.defaultFavorites) {
            val btn = Button(this).apply {
                text = "\${fav.title} — \${fav.subtitle}"
                isAllCaps = false
                gravity = Gravity.START or Gravity.CENTER_VERTICAL
                setTextColor(textPrimary)
                setBackgroundColor(bgChrome)
                layoutParams = LinearLayout.LayoutParams(
                    ViewGroup.LayoutParams.MATCH_PARENT,
                    dp(48)
                ).apply {
                    bottomMargin = dp(8)
                }
                setOnClickListener {
                    dialog.dismiss()
                    loadUrl(fav.url)
                }
            }
            sheet.addView(btn)
        }

        dialog.setContentView(sheet)
        dialog.show()
    }

    private fun createSwitchRow(
        label: String,
        initial: Boolean,
        onToggle: (Boolean) -> Unit
    ): SwitchMaterial {
        return SwitchMaterial(this).apply {
            text = label
            isChecked = initial
            setTextColor(textPrimary)
            textSize = 13f
            setPadding(0, dp(6), 0, dp(6))
            setOnCheckedChangeListener { _, isChecked -> onToggle(isChecked) }
        }
    }

    private fun dp(value: Int): Int {
        return (value * resources.displayMetrics.density).toInt()
    }
}
`,
    },
    {
      path: `app/src/main/java/${packagePath}/car/SunCarAppService.kt`,
      language: 'kotlin',
      summary: 'Android Auto CarAppService + VirtualDisplay + Presentation(WebView) สำหรับฉาย YouTube/TikTok สดขึ้นจอรถยนต์',
      content: `package ${packageName}.car

import android.annotation.SuppressLint
import android.app.Presentation
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.hardware.display.DisplayManager
import android.hardware.display.VirtualDisplay
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import android.view.WindowManager
import android.webkit.CookieManager
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.car.app.AppManager
import androidx.car.app.CarAppService
import androidx.car.app.CarContext
import androidx.car.app.Screen
import androidx.car.app.Session
import androidx.car.app.SurfaceCallback
import androidx.car.app.SurfaceContainer
import androidx.car.app.annotations.RequiresCarApi
import androidx.car.app.model.Action
import androidx.car.app.model.ActionStrip
import androidx.car.app.model.CarIcon
import androidx.car.app.model.Template
import androidx.car.app.navigation.model.NavigationTemplate
import androidx.car.app.validation.HostValidator
import androidx.core.graphics.drawable.IconCompat
import androidx.lifecycle.DefaultLifecycleObserver
import androidx.lifecycle.LifecycleOwner
import ${packageName}.AdBlockerEngine
import ${packageName}.BrowserConfig
import ${packageName}.QuotaTier
import ${packageName}.R

class SunCarAppService : CarAppService() {

    override fun createHostValidator(): HostValidator {
        return HostValidator.ALLOW_ALL_HOSTS_VALIDATOR
    }

    override fun onCreateSession(): Session {
        return SunBrowserCarSession()
    }
}

class SunBrowserCarSession : Session() {
    override fun onCreateScreen(intent: Intent): Screen {
        return SunBrowserCarScreen(carContext)
    }
}

class SunBrowserCarScreen(carContext: CarContext) : Screen(carContext), DefaultLifecycleObserver {

    private val mainHandler = Handler(Looper.getMainLooper())
    private var virtualDisplay: VirtualDisplay? = null
    private var presentation: Presentation? = null
    private var carWebView: WebView? = null
    private var currentUrl: String =
        BrowserConfig.defaultFavorites.firstOrNull()?.url ?: "https://m.youtube.com"

    private val mobileChromeUserAgent =
        "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36"

    private val surfaceCallback = object : SurfaceCallback {
        override fun onSurfaceAvailable(surfaceContainer: SurfaceContainer) {
            mainHandler.post {
                createOrUpdateCarPresentation(surfaceContainer)
            }
        }

        override fun onSurfaceDestroyed(surfaceContainer: SurfaceContainer) {
            mainHandler.post {
                releaseCarPresentation()
            }
        }

        @RequiresCarApi(2)
        override fun onScroll(distanceX: Float, distanceY: Float) {
            mainHandler.post {
                val webView = carWebView ?: return@post
                webView.evaluateJavascript(
                    "window.scrollBy(\${distanceX.toInt()}, \${distanceY.toInt()});",
                    null
                )
            }
        }

        @RequiresCarApi(5)
        override fun onClick(x: Float, y: Float) {
            mainHandler.post {
                val webView = carWebView ?: return@post
                val downTime = SystemClock.uptimeMillis()
                val downEvent = MotionEvent.obtain(downTime, downTime, MotionEvent.ACTION_DOWN, x, y, 0)
                val upEvent = MotionEvent.obtain(downTime, downTime + 40L, MotionEvent.ACTION_UP, x, y, 0)
                webView.dispatchTouchEvent(downEvent)
                webView.dispatchTouchEvent(upEvent)
                downEvent.recycle()
                upEvent.recycle()
            }
        }
    }

    init {
        lifecycle.addObserver(this)
        carContext.getCarService(AppManager::class.java).setSurfaceCallback(surfaceCallback)
    }

    override fun onDestroy(owner: LifecycleOwner) {
        releaseCarPresentation()
        super.onDestroy(owner)
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun createOrUpdateCarPresentation(surfaceContainer: SurfaceContainer) {
        val surface = surfaceContainer.surface ?: return
        val width = surfaceContainer.width.coerceAtLeast(1)
        val height = surfaceContainer.height.coerceAtLeast(1)
        val dpi = surfaceContainer.dpi.coerceAtLeast(160)

        releaseCarPresentation()

        val displayManager = carContext.getSystemService(Context.DISPLAY_SERVICE) as DisplayManager
        val vd = displayManager.createVirtualDisplay(
            "SunBrowserCarDisplay",
            width,
            height,
            dpi,
            surface,
            DisplayManager.VIRTUAL_DISPLAY_FLAG_PRESENTATION or
                DisplayManager.VIRTUAL_DISPLAY_FLAG_OWN_CONTENT_ONLY
        )
        virtualDisplay = vd

        val webView = WebView(carContext).apply {
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
            setBackgroundColor(Color.parseColor("#07090F"))
            setLayerType(View.LAYER_TYPE_HARDWARE, null)

            CookieManager.getInstance().setAcceptCookie(true)
            CookieManager.getInstance().setAcceptThirdPartyCookies(this, true)

            settings.javaScriptEnabled = BrowserConfig.javascriptEnabled
            settings.domStorageEnabled = true
            settings.databaseEnabled = true
            settings.useWideViewPort = true
            settings.loadWithOverviewMode = true
            settings.javaScriptCanOpenWindowsAutomatically = true
            settings.setSupportMultipleWindows(false)
            settings.mediaPlaybackRequiresUserGesture = false
            settings.mixedContentMode = WebSettings.MIXED_CONTENT_COMPATIBILITY_MODE
            settings.cacheMode = WebSettings.LOAD_DEFAULT
            settings.userAgentString = mobileChromeUserAgent
            settings.loadsImagesAutomatically = !BrowserConfig.blockImages &&
                BrowserConfig.quotaTier != QuotaTier.ULTRA_TEXT

            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(
                    view: WebView?,
                    request: WebResourceRequest?
                ): Boolean {
                    val uri = request?.url ?: return false
                    val scheme = uri.scheme?.lowercase() ?: return false
                    if (scheme == "http" || scheme == "https") {
                        return false
                    }
                    if (scheme == "intent") {
                        val raw = uri.toString()
                        val marker = "S.browser_fallback_url="
                        val idx = raw.indexOf(marker)
                        if (idx != -1) {
                            val encoded = raw.substring(idx + marker.length).substringBefore(";")
                            val fallback = Uri.decode(encoded)
                            if (fallback.startsWith("http://") || fallback.startsWith("https://")) {
                                view?.loadUrl(fallback)
                            }
                        }
                    }
                    return true
                }

                override fun shouldInterceptRequest(
                    view: WebView?,
                    request: WebResourceRequest?
                ): WebResourceResponse? {
                    if (request == null) return null
                    return AdBlockerEngine.interceptRequest(request)
                }

                override fun onPageFinished(view: WebView?, url: String?) {
                    super.onPageFinished(view, url)
                    if (!url.isNullOrBlank()) {
                        currentUrl = url
                    }
                    CookieManager.getInstance().flush()
                }
            }

            webChromeClient = WebChromeClient()
            loadUrl(currentUrl)
        }
        carWebView = webView

        val pres = object : Presentation(carContext, vd.display) {
            override fun onCreate(savedInstanceState: Bundle?) {
                super.onCreate(savedInstanceState)
                window?.addFlags(WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED)
                setContentView(webView)
            }
        }
        presentation = pres
        pres.show()
    }

    private fun releaseCarPresentation() {
        carWebView?.apply {
            stopLoading()
            onPause()
            destroy()
        }
        carWebView = null
        presentation?.dismiss()
        presentation = null
        virtualDisplay?.release()
        virtualDisplay = null
    }

    private fun loadCarUrl(url: String) {
        currentUrl = url
        mainHandler.post {
            carWebView?.loadUrl(url)
        }
    }

    override fun onGetTemplate(): Template {
        val youtubeFav = BrowserConfig.defaultFavorites.getOrNull(0)
        val tiktokFav = BrowserConfig.defaultFavorites.getOrNull(1)

        val actionStripBuilder = ActionStrip.Builder()
            .addAction(
                Action.Builder()
                    .setTitle(youtubeFav?.title ?: "YouTube")
                    .setOnClickListener {
                        loadCarUrl(youtubeFav?.url ?: "https://m.youtube.com")
                    }
                    .build()
            )
            .addAction(
                Action.Builder()
                    .setTitle(tiktokFav?.title ?: "TikTok")
                    .setOnClickListener {
                        loadCarUrl(tiktokFav?.url ?: "https://www.tiktok.com")
                    }
                    .build()
            )
            .addAction(
                Action.Builder()
                    .setIcon(
                        CarIcon.Builder(
                            IconCompat.createWithResource(carContext, R.drawable.ic_nav_back)
                        ).build()
                    )
                    .setOnClickListener {
                        mainHandler.post {
                            if (carWebView?.canGoBack() == true) {
                                carWebView?.goBack()
                            }
                        }
                    }
                    .build()
            )
            .addAction(
                Action.Builder()
                    .setIcon(
                        CarIcon.Builder(
                            IconCompat.createWithResource(carContext, R.drawable.ic_nav_reload)
                        ).build()
                    )
                    .setOnClickListener {
                        mainHandler.post {
                            carWebView?.reload()
                        }
                    }
                    .build()
            )

        val mapActionStrip = ActionStrip.Builder()
            .addAction(
                Action.Builder(Action.PAN)
                    .setIcon(
                        CarIcon.Builder(
                            IconCompat.createWithResource(carContext, R.drawable.ic_pan_touch)
                        ).build()
                    )
                    .build()
            )
            .build()

        return NavigationTemplate.Builder()
            .setActionStrip(actionStripBuilder.build())
            .setMapActionStrip(mapActionStrip)
            .build()
    }
}
`,
    },
    {
      path: 'README.md',
      language: 'markdown',
      summary: 'คู่มือภาษาไทยสำหรับอัปโหลดขึ้น GitHub เพื่อรับไฟล์ APK และติดตั้งลงมือถือ/Android Auto',
      content: `# ${appName} (Android Kotlin + Android Auto)

โปรเจกต์ Android Native ของ **${appName}** พร้อมระบบ:
- **Favorite & Quick Mode** (YouTube, TikTok และลิงก์ที่คุณตั้งค่าไว้)
- **Ad-Blocker & 3-Tier Quota Saver** ผ่าน \`WebViewClient.shouldInterceptRequest\`
- **Android Auto Navigation Surface + Presentation(WebView)** สำหรับฉายหน้าเว็บ YouTube และ TikTok ขึ้นหน้าจอรถยนต์ (ติดตั้งผ่าน KingInstaller หรือ \`adb install -i "com.android.vending"\`)
- **GitHub Actions** (\`.github/workflows/build-apk.yml\`) สำหรับ Build ไฟล์ \`.apk\` ออนไลน์ฟรี

## วิธีสร้างไฟล์ .APK ออนไลน์ด้วย GitHub Actions
1. สร้าง Repository ใหม่บน GitHub (Public หรือ Private ก็ได้)
2. แตกไฟล์ \`.zip\` นี้แล้วอัปโหลดไฟล์ทั้งหมด (รวมโฟลเดอร์ \`.github\`) ขึ้น GitHub
3. เปิดแท็บ **Actions** บน GitHub แล้วรอ Workflow **Build Sun Browser APK** ทำงานเสร็จ (~2-3 นาที)
4. ดาวน์โหลดไฟล์ **sun-browser-debug-apk** จากส่วน **Artifacts**

## วิธีติดตั้งสำหรับ Android Auto โหมดส่วนตัว
1. เปิด **Developer settings** ในแอป Android Auto บนมือถือ (แตะ Version 10 ครั้ง) แล้วติ๊ก **Unknown sources**
2. ติดตั้งไฟล์ APK ผ่าน ADB ด้วยคำสั่ง:
\`\`\`bash
adb install -i "com.android.vending" -r app-debug.apk
\`\`\`
`,
    },
  ];

  return files;
}

export async function downloadAndroidProjectZip(
  options: AndroidProjectOptions
): Promise<void> {
  const files = generateAndroidProjectFiles(options);
  const zip = new JSZip();

  for (const file of files) {
    zip.file(file.path, file.content);
  }

  const blob = await zip.generateAsync({ type: 'blob' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  const slug = (options.appName.trim() || 'sun-browser')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
  anchor.href = url;
  anchor.download = `${slug || 'sun-browser'}-android-project.zip`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
