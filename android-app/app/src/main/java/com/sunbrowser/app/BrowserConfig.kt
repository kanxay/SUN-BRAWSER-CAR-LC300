package com.sunbrowser.app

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
    var adBlockEnabled: Boolean = true

    @Volatile
    var quotaTier: QuotaTier = QuotaTier.BALANCED

    @Volatile
    var blockImages: Boolean = false

    @Volatile
    var javascriptEnabled: Boolean = true

    @Volatile
    var desktopMode: Boolean = false

    @Volatile
    var adsBlockedCount: Int = 0

    @Volatile
    var savedRequestsCount: Int = 0

    val defaultFavorites: MutableList<FavoriteSite> = mutableListOf(
        FavoriteSite("YouTube", "วิดีโอและสตรีมมิ่ง", "https://m.youtube.com", "YT", "#EF4444", true),
        FavoriteSite("TikTok", "วิดีโอสั้นยอดนิยม", "https://www.tiktok.com", "TT", "#F59E0B", true)
    )
}
