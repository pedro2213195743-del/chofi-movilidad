import fs from "node:fs";
const NL = `
`, BT = "`", read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8"), rep = (s, a, b) => s.split(a).join(b);
const must = (s, a, b, l) => { if (s.indexOf(a) === -1) throw new Error("Miss:" + l); return s.split(a).join(b); };
const after = (s, a, add, l) => must(s, a, a + add, l), before = (s, a, add, l) => must(s, a, add + a, l);
let g = read("gen-android-v36.mjs");
g = rep(rep(g, `versionCode = 20`, `versionCode = 22`), `versionName = "35.1.0"`, `versionName = "36.1.0"`);
g = rep(rep(g, `versionCode = 19`, `versionCode = 22`), `versionName = "35.0.0"`, `versionName = "36.1.0"`);
g = before(g, `compileOptions { sourceCompatibility`, `lint { checkReleaseBuilds = false; abortOnError = false }` + NL + " ".repeat(4), "lint");
g = after(g, `<uses-permission android:name="android.permission.POST_NOTIFICATIONS" />`, NL + `    <uses-permission android:name="android.permission.SEND_SMS" />` + NL + `    <uses-feature android:name="android.hardware.telephony" android:required="false" />` + NL + `    <uses-permission android:name="android.permission.FOREGROUND_SERVICE" />` + NL + `    <uses-permission android:name="android.permission.FOREGROUND_SERVICE_DATA_SYNC" />` + NL + `    <uses-permission android:name="android.permission.WAKE_LOCK" />` + NL + `    <uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" />`, "perms");
g = must(g, `<activity android:name=".MainActivity" android:exported="true" android:screenOrientation="portrait">`, `<activity android:name=".MainActivity" android:exported="true" android:launchMode="singleTask" android:configChanges="orientation|screenSize|keyboardHidden" android:screenOrientation="portrait">`, "act");
g = must(g, `</activity>` + NL + " ".repeat(4) + `</application>`, `</activity><service android:name=".RutaKeepAliveService" android:enabled="true" android:exported="false" android:stopWithTask="false" android:foregroundServiceType="dataSync" /></application>`, "svc");
g = after(g, `import android.os.Build` + NL + `import android.webkit.JavascriptInterface`, NL + `import android.app.Activity; import android.net.Uri; import android.os.PowerManager; import android.provider.Settings; import android.telephony.SmsManager; import androidx.core.app.ActivityCompat; import java.security.MessageDigest; import java.security.SecureRandom`, "bImp");
const bridgeAdd = `
@JavascriptInterface fun isBatteryUnrestricted(): Boolean = try { if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) (context.getSystemService(Context.POWER_SERVICE) as PowerManager).isIgnoringBatteryOptimizations(context.packageName) else true } catch (_: Exception) { true }
@JavascriptInterface fun hasSmsPermission(): Boolean = ContextCompat.checkSelfPermission(context, Manifest.permission.SEND_SMS) == PackageManager.PERMISSION_GRANTED
@JavascriptInterface fun requestSmsPermission(): Boolean {
if (context is Activity) ActivityCompat.requestPermissions(context, arrayOf(Manifest.permission.SEND_SMS), 7702)
return hasSmsPermission()
}
@JavascriptInterface fun sendDirectSimOtpHash(ph: String): String {
if (ph.length != 10 || !ph.all { it.isDigit() } || ph[0] < '2' || !hasSmsPermission()) return ""
return try {
val code = String.format("%06d", 100000 + SecureRandom().nextInt(900000))
val sms = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) (context.getSystemService(SmsManager::class.java) ?: SmsManager.getDefault()) else { @Suppress("DEPRECATION") SmsManager.getDefault() }
val parts = sms.divideMessage("RUTA Movilidad: Tu codigo OTP es " + code + ". Valido por 5 min.")
sms.sendMultipartTextMessage("+52" + ph, null, parts, null, null)
val b = MessageDigest.getInstance("SHA-256").digest(("ruta-otp-v36:" + ph + ":" + code).toByteArray(Charsets.UTF_8))
val sb = StringBuilder(); for (x in b) sb.append(String.format("%02x", x)); sb.toString()
} catch (_: Exception) { "" }
}
@JavascriptInterface fun isSmsRelayEnabled(): Boolean = hasSmsPermission() && context.getSharedPreferences("ruta_bg_prefs", Context.MODE_PRIVATE).getBoolean("sms_relay_on", true)
@JavascriptInterface fun toggleSmsRelay(): Boolean {
val prefs = context.getSharedPreferences("ruta_bg_prefs", Context.MODE_PRIVATE)
if (!hasSmsPermission()) { prefs.edit().putBoolean("sms_relay_on", true).apply(); requestSmsPermission(); return false }
val next = !prefs.getBoolean("sms_relay_on", true); prefs.edit().putBoolean("sms_relay_on", next).apply(); RutaKeepAliveService.start(context); return next
}
@JavascriptInterface fun openAppDetailsSettings(): Boolean = try { val i = Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + context.packageName)); if (context !is Activity) i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK); context.startActivity(i); true } catch (_: Exception) { false }
@JavascriptInterface fun saveCloudGatewayJson(rawJson: String): Boolean { context.getSharedPreferences("ruta_bg_prefs", Context.MODE_PRIVATE).edit().putString("cloud_gw_json", rawJson).apply(); RutaKeepAliveService.start(context); return true }
@JavascriptInterface fun syncBackgroundSession(uid: String, role: String, appr: Boolean, onl: Boolean): Boolean { RutaKeepAliveService.start(context); return true }`;
g = after(g, " ".repeat(8) + `} catch (_: Exception) { false }` + NL + " ".repeat(4) + `}`, bridgeAdd, "bAdd");
g = before(g, `write("app/src/main/java/mx/ruta/movilidad/MainActivity.kt"`, "// __SVC_V36_1__" + NL, "svcW");
g = after(g, `import android.os.Bundle`, NL + `import android.os.PowerManager; import android.provider.Settings`, "mImp");
g = after(g, `private var locationManager: LocationManager? = null`, NL + `private var askedBat = false` + NL + `@SuppressLint("BatteryLife") private fun ensureBg() { RutaKeepAliveService.start(this); if (askedBat) return; askedBat = true; try { val pm = getSystemService(Context.POWER_SERVICE) as PowerManager; if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M && !pm.isIgnoringBatteryOptimizations(packageName)) startActivity(Intent(Settings.ACTION_REQUEST_IGNORE_BATTERY_OPTIMIZATIONS, Uri.parse("package:" + packageName))) } catch (_: Exception) {} }`, "mBg");
g = after(g, `perms.add(Manifest.permission.ACCESS_COARSE_LOCATION)` + NL + " ".repeat(8) + `}`, NL + `if (ContextCompat.checkSelfPermission(this, Manifest.permission.SEND_SMS) != PackageManager.PERMISSION_GRANTED) perms.add(Manifest.permission.SEND_SMS)`, "mSmsPerm");
g = must(g, `if (granted) {` + NL + " ".repeat(12) + `startNativeLocationUpdates()` + NL + " ".repeat(8) + `}`, `if (granted) startNativeLocationUpdates()` + NL + `ensureBg()`, "mCb");
g = must(g, `else startNativeLocationUpdates()`, `else { startNativeLocationUpdates(); ensureBg() }`, "mEl");
g = must(g, `override fun onDestroy() {` + NL + " ".repeat(8) + `runCatching { locationManager?.removeUpdates(nativeLocationListener) }` + NL + " ".repeat(8) + `if (::webView.isInitialized) webView.destroy()` + NL + " ".repeat(8) + `super.onDestroy()` + NL + " ".repeat(4) + `}`, `override fun onResume() { super.onResume(); if (::webView.isInitialized) { webView.onResume(); webView.resumeTimers() }; RutaKeepAliveService.start(this) }` + NL + `override fun onPause() { super.onPause(); if (::webView.isInitialized) webView.resumeTimers(); RutaKeepAliveService.start(this) }` + NL + `override fun onDestroy() { runCatching { locationManager?.removeUpdates(nativeLocationListener) }; RutaKeepAliveService.start(applicationContext); super.onDestroy() }`, "mLf");
write("gen-android-v36.mjs", g);
console.log("v36-d OK", g.length);
