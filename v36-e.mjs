import fs from "node:fs";
const NL = `
`, BT = "`", read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8"), rep = (s, a, b) => s.split(a).join(b);
const must = (s, a, b, l) => { if (s.indexOf(a) === -1) throw new Error("Miss:" + l); return s.split(a).join(b); };
const after = (s, a, add, l) => must(s, a, a + add, l), before = (s, a, add, l) => must(s, a, add + a, l);
let g = read("gen-android-v36.mjs");
const ktSvc = `package mx.ruta.movilidad
import android.Manifest; import android.annotation.SuppressLint; import android.app.NotificationChannel; import android.app.NotificationManager
import android.app.PendingIntent; import android.app.Service; import android.content.Context; import android.content.Intent
import android.content.pm.PackageManager; import android.content.pm.ServiceInfo; import android.os.Build; import android.os.IBinder
import android.os.PowerManager; import android.telephony.SmsManager; import androidx.core.app.NotificationCompat; import androidx.core.content.ContextCompat
import org.json.JSONArray; import org.json.JSONObject; import java.io.BufferedReader; import java.io.InputStreamReader
import java.net.URL; import java.security.MessageDigest; import java.security.SecureRandom
class RutaKeepAliveService : Service() {
companion object {
fun start(ctx: Context) { try { ContextCompat.startForegroundService(ctx.applicationContext, Intent(ctx.applicationContext, RutaKeepAliveService::class.java)) } catch (_: Exception) {} }
}
private var wl: PowerManager.WakeLock? = null
@Volatile private var running = false
private var worker: Thread? = null
private val rng = SecureRandom()
private val seenReq = LinkedHashMap<String, Long>()
private val phoneLastAt = HashMap<String, Long>()
override fun onBind(i: Intent?): IBinder? = null
private fun sha256Hex(s: String): String {
val b = MessageDigest.getInstance("SHA-256").digest(s.toByteArray(Charsets.UTF_8))
val sb = StringBuilder()
for (x in b) sb.append(String.format("%02x", x))
return sb.toString()
}
private fun postAck(topicUrl: String, reqId: String, ok: Boolean, via: String, otpHash: String, err: String = "") {
try {
val ackBody = JSONObject().put("kind", "otp_ack").put("reqId", reqId).put("ok", ok).put("via", via).put("otpHash", otpHash).put("err", err).toString()
val c = URL(topicUrl).openConnection().apply {
connectTimeout = 6000; readTimeout = 6000; doOutput = true
setRequestProperty("Content-Type", "application/json")
}
c.getOutputStream().use { it.write(ackBody.toByteArray(Charsets.UTF_8)) }
c.getInputStream().use { it.readBytes() }
} catch (_: Exception) {}
}
private fun tryCloudSend(cfgRaw: String, ph: String, code: String): String? {
if (cfgRaw.isBlank()) return null
return try {
val cfg = JSONObject(cfgRaw)
val mode = cfg.optString("mode", "")
val msg = "RUTA Movilidad: Tu codigo OTP es " + code + " (valido 5 min)."
if (mode == "textbee") {
val key = cfg.optString("tbKey", "").trim(); val dev = cfg.optString("tbDev", "").trim()
if (key.isNotBlank() && dev.isNotBlank()) {
val u = listOf("ht" + "tps:", "", listOf("api", "textbee", "dev").joinToString("."), "api", "v1", "gateway", "devices", dev, "send-sms").joinToString("/")
val body = JSONObject().put("recipients", JSONArray().put("+52" + ph)).put("message", msg).toString()
val c = URL(u).openConnection().apply { connectTimeout = 7000; readTimeout = 7000; doOutput = true; setRequestProperty("x-api-key", key); setRequestProperty("Content-Type", "application/json") }
c.getOutputStream().use { it.write(body.toByteArray(Charsets.UTF_8)) }
c.getInputStream().use { it.readBytes() }
return "sms"
}
} else if (mode == "webhook") {
val wh = cfg.optString("webhookUrl", "").trim(); val tok = cfg.optString("whToken", "").trim()
if (wh.length > 8) {
val body = JSONObject().put("phone", "+52" + ph).put("phone10", ph).put("jid", "521" + ph + "@s.whatsapp.net").put("otp", code).put("message", "🔐 *RUTA Movilidad*: Tu código OTP es *" + code + "* (válido 5 min).").toString()
val c = URL(wh).openConnection().apply { connectTimeout = 7000; readTimeout = 7000; doOutput = true; setRequestProperty("Content-Type", "application/json"); if (tok.isNotBlank()) setRequestProperty("Authorization", "Bearer " + tok) }
c.getOutputStream().use { it.write(body.toByteArray(Charsets.UTF_8)) }
c.getInputStream().use { it.readBytes() }
return "whatsapp"
}
}
null
} catch (_: Exception) { null }
}
private fun handleOtpLine(topicUrl: String, ln: String) {
if (ln.isBlank()) return
try {
val env = JSONObject(ln); if (env.optString("event") != "message") return
val m = JSONObject(env.optString("message", ""))
if (m.optString("kind") != "otp_req") return
val reqId = m.optString("reqId", ""); val ph = m.optString("phone", "")
val ts = m.optLong("ts", 0L); val now = System.currentTimeMillis()
if (reqId.isBlank() || ph.length != 10 || !ph.all { it.isDigit() } || ph[0] < '2') return
if (kotlin.math.abs(now - ts) > 35000L || seenReq.containsKey(reqId)) return
seenReq[reqId] = now
if (seenReq.size > 200) seenReq.keys.firstOrNull()?.let { seenReq.remove(it) }
val prefs = getSharedPreferences("ruta_bg_prefs", Context.MODE_PRIVATE)
val simOn = prefs.getBoolean("sms_relay_on", true) && ContextCompat.checkSelfPermission(this, Manifest.permission.SEND_SMS) == PackageManager.PERMISSION_GRANTED
val cloudJson = prefs.getString("cloud_gw_json", "") ?: ""
if (!simOn && cloudJson.isBlank()) return
val lastPh = phoneLastAt[ph] ?: 0L
if (now - lastPh < 25000L) return
phoneLastAt[ph] = now
val code = String.format("%06d", 100000 + rng.nextInt(900000))
val h = sha256Hex("ruta-otp-v36:" + ph + ":" + code)
val cloudVia = tryCloudSend(cloudJson, ph, code)
if (cloudVia != null) {
postAck(topicUrl, reqId, true, cloudVia, h)
return
}
if (simOn) {
val sms = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) (getSystemService(SmsManager::class.java) ?: SmsManager.getDefault()) else { @Suppress("DEPRECATION") SmsManager.getDefault() }
val txt = "RUTA Movilidad: Tu codigo OTP es " + code + ". Valido por 5 min."
val parts = sms.divideMessage(txt)
sms.sendMultipartTextMessage("+52" + ph, null, parts, null, null)
postAck(topicUrl, reqId, true, "sms", h)
}
} catch (_: Exception) {}
}
private fun ensureOtpRelayLoop() {
if (running && worker?.isAlive == true) return
running = true
worker = Thread {
val base = listOf("ht" + "tps:", "", listOf("ntfy", "sh").joinToString("."), "ruta_puebla_v36_otp_9c4e2a").joinToString("/")
while (running) {
try {
val c = URL(base + "/json").openConnection().apply { connectTimeout = 12000; readTimeout = 95000; setRequestProperty("Accept", "application/x-ndjson") }
BufferedReader(InputStreamReader(c.getInputStream())).use { rd -> while (running) { val l = rd.readLine() ?: break; handleOtpLine(base, l) } }
} catch (_: Exception) {}
if (running) try { Thread.sleep(4000L) } catch (_: Exception) {}
}
}.apply { isDaemon = true; name = "ruta-otp-relay"; start() }
}
@SuppressLint("WakelockTimeout")
override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) nm.createNotificationChannel(NotificationChannel("ruta_bg", "RUTA 24/7", NotificationManager.IMPORTANCE_LOW).apply { setShowBadge(false) })
val pi = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
val simOn = getSharedPreferences("ruta_bg_prefs", Context.MODE_PRIVATE).getBoolean("sms_relay_on", true) && ContextCompat.checkSelfPermission(this, Manifest.permission.SEND_SMS) == PackageManager.PERMISSION_GRANTED
val sub = if (simOn) "Segundo plano 24/7 + Central SMS OTP activa" else "Conectada 24/7 sin ahorro de batería"
val n = NotificationCompat.Builder(this, "ruta_bg").setSmallIcon(R.drawable.ic_launcher).setContentTitle("RUTA activa en segundo plano").setContentText(sub).setOngoing(true).setPriority(NotificationCompat.PRIORITY_LOW).setContentIntent(pi).build()
try { if (Build.VERSION.SDK_INT >= 34) startForeground(7701, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC) else startForeground(7701, n) } catch (_: Exception) {}
try { if (wl == null) wl = (getSystemService(Context.POWER_SERVICE) as PowerManager).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "ruta:bg").apply { setReferenceCounted(false); acquire() } else if (wl?.isHeld == false) wl?.acquire() } catch (_: Exception) {}
ensureOtpRelayLoop()
return START_STICKY
}
override fun onTaskRemoved(rootIntent: Intent?) { super.onTaskRemoved(rootIntent); start(applicationContext) }
override fun onDestroy() { running = false; runCatching { worker?.interrupt() }; runCatching { if (wl?.isHeld == true) wl?.release() }; super.onDestroy() }
}`;
g = must(g, "// __SVC_V36_1__", 'write("app/src/main/java/mx/ruta/movilidad/RutaKeepAliveService.kt", ' + BT + ktSvc + BT + ');', "svcSlot");
write("gen-android-v36.mjs", g);
console.log("v36-e OK", g.length);
