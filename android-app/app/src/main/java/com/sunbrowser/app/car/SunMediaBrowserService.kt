package com.sunbrowser.app.car

import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Typeface
import android.os.Bundle
import android.support.v4.media.MediaBrowserCompat
import android.support.v4.media.MediaDescriptionCompat
import android.support.v4.media.MediaMetadataCompat
import android.support.v4.media.session.MediaSessionCompat
import android.support.v4.media.session.PlaybackStateCompat
import androidx.media.MediaBrowserServiceCompat
import com.sunbrowser.app.BrowserConfig
import com.sunbrowser.app.MainActivity
import com.sunbrowser.app.QuotaTier

class SunMediaBrowserService : MediaBrowserServiceCompat() {

    private lateinit var mediaSession: MediaSessionCompat

    override fun onCreate() {
        super.onCreate()

        mediaSession = MediaSessionCompat(this, "SunBrowserCarMediaSession").apply {
            setCallback(object : MediaSessionCompat.Callback() {
                override fun onPlayFromMediaId(mediaId: String?, extras: Bundle?) {
                    handleSelection(mediaId)
                }

                override fun onPlay() {
                    updatePlaybackState(
                        PlaybackStateCompat.STATE_PLAYING,
                        "Sun Browser",
                        "พร้อมเล่นเสียง YouTube / TikTok จากมือถือ",
                        "SUN",
                        "#F59E0B"
                    )
                }

                override fun onPause() {
                    updatePlaybackState(
                        PlaybackStateCompat.STATE_PAUSED,
                        "Sun Browser",
                        "หยุดชั่วคราว",
                        "SUN",
                        "#F59E0B"
                    )
                }

                override fun onStop() {
                    updatePlaybackState(
                        PlaybackStateCompat.STATE_STOPPED,
                        "Sun Browser",
                        "เลือก YouTube หรือ TikTok",
                        "SUN",
                        "#F59E0B"
                    )
                }
            })
            isActive = true
        }

        sessionToken = mediaSession.sessionToken
        updatePlaybackState(
            PlaybackStateCompat.STATE_PAUSED,
            "Sun Browser",
            "เลือก YouTube หรือ TikTok จากรายการ",
            "SUN",
            "#F59E0B"
        )
    }

    override fun onGetRoot(
        clientPackageName: String,
        clientUid: Int,
        rootHints: Bundle?
    ): BrowserRoot {
        return BrowserRoot("sun_browser_root", null)
    }

    override fun onLoadChildren(
        parentId: String,
        result: Result<MutableList<MediaBrowserCompat.MediaItem>>
    ) {
        val items = mutableListOf<MediaBrowserCompat.MediaItem>()

        for ((index, fav) in BrowserConfig.defaultFavorites.withIndex()) {
            val art = createCardBitmap(fav.title, fav.monogram, fav.accentHex)
            val desc = MediaDescriptionCompat.Builder()
                .setMediaId("fav_$index")
                .setTitle(fav.title)
                .setSubtitle("${fav.subtitle} · เปิดบนมือถือและส่งเสียงออกรถ")
                .setIconBitmap(art)
                .build()

            items.add(
                MediaBrowserCompat.MediaItem(
                    desc,
                    MediaBrowserCompat.MediaItem.FLAG_PLAYABLE
                )
            )
        }

        val adDesc = MediaDescriptionCompat.Builder()
            .setMediaId("toggle_adblock")
            .setTitle("Ad-Blocker: " + if (BrowserConfig.adBlockEnabled) "เปิดอยู่" else "ปิด")
            .setSubtitle("แตะเพื่อสลับการบล็อกโฆษณา")
            .setIconBitmap(createCardBitmap("Ad-Block", "AD", "#10B981"))
            .build()

        items.add(
            MediaBrowserCompat.MediaItem(
                adDesc,
                MediaBrowserCompat.MediaItem.FLAG_PLAYABLE
            )
        )

        val quotaDesc = MediaDescriptionCompat.Builder()
            .setMediaId("cycle_quota")
            .setTitle("ประหยัดโควต้า: " + BrowserConfig.quotaTier.label)
            .setSubtitle("แตะเพื่อสลับ ปกติ / สมดุล / ข้อความล้วน")
            .setIconBitmap(createCardBitmap("Quota", "QT", "#38BDF8"))
            .build()

        items.add(
            MediaBrowserCompat.MediaItem(
                quotaDesc,
                MediaBrowserCompat.MediaItem.FLAG_PLAYABLE
            )
        )

        result.sendResult(items)
    }

    private fun handleSelection(mediaId: String?) {
        if (mediaId == null) return

        when {
            mediaId.startsWith("fav_") -> {
                val index = mediaId.removePrefix("fav_").toIntOrNull()
                val fav = if (index != null) BrowserConfig.defaultFavorites.getOrNull(index) else null
                if (fav != null) {
                    updatePlaybackState(
                        PlaybackStateCompat.STATE_PLAYING,
                        fav.title,
                        "${fav.subtitle} · กำลังเปิดใน Sun Browser",
                        fav.monogram,
                        fav.accentHex
                    )
                    try {
                        val launchIntent = Intent(this, MainActivity::class.java).apply {
                            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
                            putExtra("OPEN_URL", fav.url)
                        }
                        startActivity(launchIntent)
                    } catch (_: Exception) {
                    }
                }
            }
            mediaId == "toggle_adblock" -> {
                BrowserConfig.adBlockEnabled = !BrowserConfig.adBlockEnabled
                notifyChildrenChanged("sun_browser_root")
                updatePlaybackState(
                    PlaybackStateCompat.STATE_PAUSED,
                    "Ad-Blocker",
                    if (BrowserConfig.adBlockEnabled) "เปิดอยู่" else "ปิด",
                    "AD",
                    "#10B981"
                )
            }
            mediaId == "cycle_quota" -> {
                val values = QuotaTier.entries
                val next = values[(values.indexOf(BrowserConfig.quotaTier) + 1) % values.size]
                BrowserConfig.quotaTier = next
                notifyChildrenChanged("sun_browser_root")
                updatePlaybackState(
                    PlaybackStateCompat.STATE_PAUSED,
                    "โหมดประหยัดโควต้า",
                    next.label,
                    "QT",
                    "#38BDF8"
                )
            }
        }
    }

    private fun updatePlaybackState(
        state: Int,
        title: String,
        subtitle: String,
        monogram: String,
        accentHex: String
    ) {
        val stateBuilder = PlaybackStateCompat.Builder()
            .setActions(
                PlaybackStateCompat.ACTION_PLAY or
                    PlaybackStateCompat.ACTION_PAUSE or
                    PlaybackStateCompat.ACTION_PLAY_PAUSE or
                    PlaybackStateCompat.ACTION_STOP or
                    PlaybackStateCompat.ACTION_PLAY_FROM_MEDIA_ID
            )
            .setState(state, PlaybackStateCompat.PLAYBACK_POSITION_UNKNOWN, 1.0f)

        val artBitmap = createCardBitmap(title, monogram, accentHex)

        mediaSession.setPlaybackState(stateBuilder.build())
        mediaSession.setMetadata(
            MediaMetadataCompat.Builder()
                .putString(MediaMetadataCompat.METADATA_KEY_TITLE, title)
                .putString(MediaMetadataCompat.METADATA_KEY_ARTIST, "Sun Browser")
                .putString(MediaMetadataCompat.METADATA_KEY_ALBUM, subtitle)
                .putBitmap(MediaMetadataCompat.METADATA_KEY_ALBUM_ART, artBitmap)
                .putBitmap(MediaMetadataCompat.METADATA_KEY_DISPLAY_ICON, artBitmap)
                .build()
        )
    }

    private fun createCardBitmap(title: String, monogram: String, accentHex: String): Bitmap {
        val size = 512
        val bitmap = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
        val canvas = Canvas(bitmap)

        canvas.drawColor(Color.parseColor("#07090F"))

        val cardPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#111622")
        }
        canvas.drawRoundRect(RectF(28f, 28f, 484f, 484f), 56f, 56f, cardPaint)

        val accentColor = try {
            Color.parseColor(accentHex)
        } catch (_: Exception) {
            Color.parseColor("#F59E0B")
        }

        val badgePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = accentColor
        }
        canvas.drawRoundRect(RectF(156f, 110f, 356f, 310f), 48f, 48f, badgePaint)

        val monoPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#07090F")
            textSize = 96f
            typeface = Typeface.DEFAULT_BOLD
            textAlign = Paint.Align.CENTER
        }
        canvas.drawText(monogram, 256f, 242f, monoPaint)

        val titlePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.parseColor("#F1F5F9")
            textSize = 48f
            typeface = Typeface.DEFAULT_BOLD
            textAlign = Paint.Align.CENTER
        }
        canvas.drawText(title, 256f, 392f, titlePaint)

        return bitmap
    }

    override fun onDestroy() {
        mediaSession.release()
        super.onDestroy()
    }
}
