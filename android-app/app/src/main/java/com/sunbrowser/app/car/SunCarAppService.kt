package com.sunbrowser.app.car

import android.content.Intent
import androidx.car.app.CarAppService
import androidx.car.app.CarContext
import androidx.car.app.Screen
import androidx.car.app.Session
import androidx.car.app.model.Action
import androidx.car.app.model.ItemList
import androidx.car.app.model.ListTemplate
import androidx.car.app.model.Row
import androidx.car.app.model.Template
import androidx.car.app.validation.HostValidator
import com.sunbrowser.app.BrowserConfig
import com.sunbrowser.app.MainActivity
import com.sunbrowser.app.QuotaTier

class SunCarAppService : CarAppService() {

    override fun createHostValidator(): HostValidator {
        return HostValidator.ALLOW_ALL_HOSTS_VALIDATOR
    }

    override fun onCreateSession(): Session {
        return object : Session() {
            override fun onCreateScreen(intent: Intent): Screen {
                return SunCarHomeScreen(carContext)
            }
        }
    }
}

class SunCarHomeScreen(carContext: CarContext) : Screen(carContext) {

    override fun onGetTemplate(): Template {
        val listBuilder = ItemList.Builder()

        for (fav in BrowserConfig.defaultFavorites.filter { it.pinnedToCar }) {
            listBuilder.addItem(
                Row.Builder()
                    .setTitle(fav.title)
                    .addText("${fav.subtitle} · ${fav.url}")
                    .setOnClickListener {
                        val launchIntent = Intent(carContext, MainActivity::class.java).apply {
                            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
                            putExtra("OPEN_URL", fav.url)
                        }
                        carContext.startActivity(launchIntent)
                    }
                    .build()
            )
        }

        listBuilder.addItem(
            Row.Builder()
                .setTitle("Ad-Blocker: " + if (BrowserConfig.adBlockEnabled) "เปิดอยู่" else "ปิด")
                .addText("แตะเพื่อสลับสถานะบล็อกโฆษณา")
                .setOnClickListener {
                    BrowserConfig.adBlockEnabled = !BrowserConfig.adBlockEnabled
                    invalidate()
                }
                .build()
        )

        listBuilder.addItem(
            Row.Builder()
                .setTitle("โหมดประหยัดโควต้า: " + BrowserConfig.quotaTier.label)
                .addText("แตะเพื่อสลับ ปกติ / สมดุล / ข้อความล้วน")
                .setOnClickListener {
                    val values = QuotaTier.entries
                    val next = values[(values.indexOf(BrowserConfig.quotaTier) + 1) % values.size]
                    BrowserConfig.quotaTier = next
                    invalidate()
                }
                .build()
        )

        return ListTemplate.Builder()
            .setTitle("Sun Browser")
            .setHeaderAction(Action.APP_ICON)
            .setSingleList(listBuilder.build())
            .build()
    }
}
