import fs from "node:fs";
const BT = "`", read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8");
let g = read("gen-android-v36.mjs");
const s0 = g.indexOf('write("app/src/main/java/mx/ruta/movilidad/RutaKeepAliveService.kt",');
const s1 = g.indexOf('write("app/src/main/java/mx/ruta/movilidad/RutaBootReceiver.kt",');
if (s0 === -1 || s1 === -1 || s1 <= s0) throw new Error("Miss:svcSlice");
const p1 = `package mx.ruta.movilidad
import android.Manifest; import android.annotation.SuppressLint; import android.app.AlarmManager; import android.app.Notification
import android.app.NotificationChannel; import android.app.NotificationManager; import android.app.PendingIntent; import android.app.Service
import android.content.Context; import android.content.Intent; import android.content.pm.PackageManager; import android.content.pm.ServiceInfo
import android.net.ConnectivityManager; import android.net.Network; import android.net.wifi.WifiManager; import android.os.Build
import android.os.IBinder; import android.os.PowerManager; import android.os.SystemClock; import android.telephony.SmsManager
import androidx.core.app.NotificationCompat; import androidx.core.content.ContextCompat; import org.json.JSONArray; import org.json.JSONObject
import java.io.BufferedReader; import java.io.InputStreamReader; import java.net.HttpURLConnection; import java.net.URL
import java.security.MessageDigest; import java.security.SecureRandom
class RutaKeepAliveService : Service() {
companion object {
private val seenAlerts = LinkedHashMap<String, Long>()
private var loadedSeen = false
fun start(ctx: Context) { try { ContextCompat.startForegroundService(ctx.applicationContext, Intent(ctx.applicationContext, RutaKeepAliveService::class.java)) } catch (_: Exception) {} }
@Synchronized fun postAlertOnce(ctx: Context, dedupKey: String, title: String, body: String): Boolean {
if (title.isBlank() && body.isBlank()) return false
return try {
val appCtx = ctx.applicationContext
val prefs = appCtx.getSharedPreferences("ruta_bg_prefs", Context.MODE_PRIVATE)
if (!loadedSeen) {
loadedSeen = true
val raw = prefs.getString("seen_alert_keys", "") ?: ""
if (raw.isNotBlank()) raw.split("|").filter { it.isNotBlank() }.forEach { seenAlerts[it] = 1L }
}
val now = System.currentTimeMillis()
if (dedupKey.isNotBlank()) {
if (seenAlerts.containsKey(dedupKey)) return false
seenAlerts[dedupKey] = now
while (seenAlerts.size > 160) { val fk = seenAlerts.keys.firstOrNull() ?: break; seenAlerts.remove(fk) }
prefs.edit().putString("seen_alert_keys", seenAlerts.keys.joinToString("|")).apply()
}
if (Build.VERSION.SDK_INT >= 33 && ContextCompat.checkSelfPermission(appCtx, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return false
try { (appCtx.getSystemService(Context.POWER_SERVICE) as PowerManager).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "ruta:alert").apply { setReferenceCounted(false); acquire(3500L) } } catch (_: Exception) {}
val chId = "ruta_push_v37"; val vib = longArrayOf(0L, 280L, 120L, 320L)
val nm = appCtx.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
val ch = NotificationChannel(chId, "Alertas de Viaje RUTA", NotificationManager.IMPORTANCE_HIGH).apply {
description = "Solicitudes de viaje, mensajes y avisos en segundo plano"
enableVibration(true); vibrationPattern = vib; enableLights(true); lockscreenVisibility = Notification.VISIBILITY_PUBLIC
}
nm.createNotificationChannel(ch)
}
val nId = if (dedupKey.isNotBlank()) 9000 + ((dedupKey.hashCode() and 0x7FFFFFFF) % 80000) else (now and 0x7FFFFFFF).toInt()
val launch = Intent(appCtx, MainActivity::class.java).apply { flags = Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP }
val pi = PendingIntent.getActivity(appCtx, nId, launch, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
val n = NotificationCompat.Builder(appCtx, chId).setSmallIcon(R.drawable.ic_launcher).setContentTitle(title.take(85)).setContentText(body.take(220))
.setStyle(NotificationCompat.BigTextStyle().bigText(body.take(260))).setPriority(NotificationCompat.PRIORITY_MAX).setCategory(NotificationCompat.CATEGORY_MESSAGE)
.setVisibility(NotificationCompat.VISIBILITY_PUBLIC).setDefaults(NotificationCompat.DEFAULT_ALL).setVibrate(vib).setContentIntent(pi).setAutoCancel(true).build()
nm.notify(nId, n); true
} catch (_: Exception) { false }
}
}
private var wl: PowerManager.WakeLock? = null; private var wfl: WifiManager.WifiLock? = null
@Volatile private var running = false
private var otpWorker: Thread? = null; private var rideWorker: Thread? = null; private var drvWorker: Thread? = null; private var pollWorker: Thread? = null
@Volatile private var rideConn: HttpURLConnection? = null; @Volatile private var drvConn: HttpURLConnection? = null
private var netReg = false
private val netCb = object : ConnectivityManager.NetworkCallback() {
override fun onAvailable(network: Network) { runCatching { rideConn?.disconnect() }; runCatching { drvConn?.disconnect() } }
override fun onLost(network: Network) { runCatching { rideConn?.disconnect() }; runCatching { drvConn?.disconnect() } }
}
private val rng = SecureRandom(); private val seenReq = LinkedHashMap<String, Long>(); private val phoneLastAt = HashMap<String, Long>()
private val rideLock = Any(); private val drvLock = Any()
private val seenRideEnv = LinkedHashMap<String, Long>(); private val seenDrvEnv = LinkedHashMap<String, Long>()
private val rideStatMap = LinkedHashMap<String, String>(); private val rideMcMap = HashMap<String, Int>(); private val rideUpdMap = HashMap<String, Long>()
@Volatile private var lastRideTs = 0L; @Volatile private var lastDrvTs = 0L; @Volatile private var rideCutSec = 0L; @Volatile private var drvCutSec = 0L
override fun onBind(i: Intent?): IBinder? = null
private fun sha256Hex(s: String): String {
val b = MessageDigest.getInstance("SHA-256").digest(s.toByteArray(Charsets.UTF_8))
val sb = StringBuilder(); for (x in b) sb.append(String.format("%02x", x)); return sb.toString()
}
// __SVC_P2__`;
g = g.slice(0, s0) + 'write("app/src/main/java/mx/ruta/movilidad/RutaKeepAliveService.kt", ' + BT + p1 + BT + ');' + `
` + g.slice(s1);
write("gen-android-v36.mjs", g);
console.log("v36-q OK", g.length);
