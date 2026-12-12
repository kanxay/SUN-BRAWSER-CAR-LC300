package com.sunbrowser.app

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

        val contentFrame = FrameLayout(this).apply {
            layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f)
        }

        webView = WebView(this).apply {
            visibility = View.GONE
            setBackgroundColor(bgObsidian)
            setLayerType(View.LAYER_TYPE_HARDWARE, null)

            CookieManager.getInstance().apply {
                setAcceptCookie(true)
                setAcceptThirdPartyCookies(this@apply, true)
            }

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
                    // Block native app deep links (intent://, snssdk1233://, tiktok://, market://)
                    // so TikTok stays inside Sun Browser instead of failing with ERR_UNKNOWN_URL_SCHEME.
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
                        shieldStatusText.text = "โหลดหน้าไม่สำเร็จ: ${error?.description ?: "Network error"}"
                    }
                }
            }

            webChromeClient = object : WebChromeClient() {
                override fun onProgressChanged(view: WebView?, newProgress: Int) {
                    progressBar.progress = newProgress
                    progressBar.visibility = if (newProgress in 1..99) View.VISIBLE else View.GONE
                }

                override fun onShowCustomView(view: View?, callback: CustomViewCallback?) {
                    if (customView != null) {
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
            text = "Sun Browser"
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
            else -> "https://www.google.com/search?q=${Uri.encode(trimmed)}"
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
            "$shield · ${BrowserConfig.quotaTier.label} · บล็อก ${BrowserConfig.adsBlockedCount} · ประหยัด ${BrowserConfig.savedRequestsCount}"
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
                text = "${fav.title} — ${fav.subtitle}"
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
