package com.sunbrowser.app.car

import android.content.Intent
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
                        "พร้อมเปิด YouTube / TikTok"
                    )
                }

                override fun onPause() {
                    updatePlaybackState(
                        PlaybackStateCompat.STATE_PAUSED,
                        "Sun Browser",
                        "หยุดชั่วคราว"
                    )
                }

                override fun onStop() {
                    updatePlaybackState(
                        PlaybackStateCompat.STATE_STOPPED,
                        "Sun Browser",
                        "พร้อมใช้งาน"
                    )
                }
            })
            isActive = true
        }

        sessionToken = mediaSession.sessionToken
        updatePlaybackState(
            PlaybackStateCompat.STATE_PAUSED,
            "Sun Browser",
            "เลือก YouTube หรือ TikTok"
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
            val desc = MediaDescriptionCompat.Builder()
                .setMediaId("fav_$index")
                .setTitle(fav.title)
                .setSubtitle("${fav.subtitle} · ${fav.url}")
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
                    updatePlaybackState(PlaybackStateCompat.STATE_PLAYING, fav.title, fav.subtitle)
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
                    if (BrowserConfig.adBlockEnabled) "เปิดอยู่" else "ปิด"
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
                    next.label
                )
            }
        }
    }

    private fun updatePlaybackState(state: Int, title: String, subtitle: String) {
        val stateBuilder = PlaybackStateCompat.Builder()
            .setActions(
                PlaybackStateCompat.ACTION_PLAY or
                    PlaybackStateCompat.ACTION_PAUSE or
                    PlaybackStateCompat.ACTION_PLAY_PAUSE or
                    PlaybackStateCompat.ACTION_STOP or
                    PlaybackStateCompat.ACTION_PLAY_FROM_MEDIA_ID
            )
            .setState(state, PlaybackStateCompat.PLAYBACK_POSITION_UNKNOWN, 1.0f)

        mediaSession.setPlaybackState(stateBuilder.build())
        mediaSession.setMetadata(
            MediaMetadataCompat.Builder()
                .putString(MediaMetadataCompat.METADATA_KEY_TITLE, title)
                .putString(MediaMetadataCompat.METADATA_KEY_ARTIST, "Sun Browser")
                .putString(MediaMetadataCompat.METADATA_KEY_ALBUM, subtitle)
                .build()
        )
    }

    override fun onDestroy() {
        mediaSession.release()
        super.onDestroy()
    }
}
