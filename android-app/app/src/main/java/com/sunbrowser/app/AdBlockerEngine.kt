package com.sunbrowser.app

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
