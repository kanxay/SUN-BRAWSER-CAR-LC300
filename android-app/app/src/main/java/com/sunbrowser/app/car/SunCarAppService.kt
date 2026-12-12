package com.sunbrowser.app.car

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
import com.sunbrowser.app.AdBlockerEngine
import com.sunbrowser.app.BrowserConfig
import com.sunbrowser.app.QuotaTier
import com.sunbrowser.app.R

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
                    "window.scrollBy(${distanceX.toInt()}, ${distanceY.toInt()});",
                    null
                )
            }
        }

        @RequiresCarApi(5)
        override fun onClick(x: Float, y: Float) {
            mainHandler.post {
                val webView = carWebView ?: return@post
                val downTime = SystemClock.uptimeMillis()
                val downEvent = MotionEvent.obtain(
                    downTime,
                    downTime,
                    MotionEvent.ACTION_DOWN,
                    x,
                    y,
                    0
                )
                val upEvent = MotionEvent.obtain(
                    downTime,
                    downTime + 40L,
                    MotionEvent.ACTION_UP,
                    x,
                    y,
                    0
                )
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
