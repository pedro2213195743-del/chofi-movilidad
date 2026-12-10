import fs from "node:fs";
const read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8");
const must = (s, a, b, l) => { if (s.indexOf(a) === -1) throw new Error("Miss:" + l); return s.split(a).join(b); };
let g = read("gen-android-v36.mjs"), sJs = read("sync.js");
const km = sJs.indexOf('EXPECTED_K2 = "');
if (km === -1) throw new Error("Miss:k2");
const k2v = sJs.slice(km + 15, km + 79);
const p3 = (`private fun handleDrvPushLine(ln: String) {
if (ln.isBlank()) return
synchronized(drvLock) {
try {
val env = JSONObject(ln); if (env.optString("event") != "message") return
val eid = env.optString("id", ""); val et = env.optLong("time", 0L); val prefs = getSharedPreferences("ruta_bg_prefs", Context.MODE_PRIVATE)
if (et > lastDrvTs) { lastDrvTs = et; prefs.edit().putLong("bg_last_drv_ts", et).apply() }
if (eid.isNotBlank()) { if (seenDrvEnv.containsKey(eid)) return; seenDrvEnv[eid] = et; if (seenDrvEnv.size > 280) seenDrvEnv.keys.firstOrNull()?.let { seenDrvEnv.remove(it) } }
val raw = env.optString("message", ""); if (raw.isBlank()) return
val d = JSONObject(raw); val did = d.optString("id", ""); val st = d.optString("status", ""); if (did.isBlank() || st.isBlank()) return
if (st == "approved" || st == "rejected") {
val pr = d.optString("proof", ""); val k2 = "__K2_VAL__"
if (pr.length != 64 || sha256Hex("ruta-k2:" + pr) != k2) return
}
if (et > 0L && et < drvCutSec) return
val uid = prefs.getString("bg_uid", "") ?: ""; val role = prefs.getString("bg_role", "") ?: ""; if (uid.isBlank() || role.isBlank()) return
val dKey = "drv:" + did + ":" + st + ":" + d.optLong("decidedAt", 0L) + ":" + d.optString("selfieUrl", "").takeLast(14)
if (role == "admin" && st == "pending") postAlertOnce(this, dKey, "🪪 Nueva solicitud con documentos", d.optString("name", "Conductor") + " · " + d.optString("vehicle", "") + " (" + d.optString("plates", "") + ")")
else if (role == "driver" && did == uid) {
if (st == "approved") { prefs.edit().putBoolean("bg_appr", true).apply(); postAlertOnce(this, dKey, "✅ ¡Documentos y cuenta aprobados!", "Ya puedes conectarte y aceptar pasajeros") }
else if (st == "rejected") { prefs.edit().putBoolean("bg_appr", false).apply(); postAlertOnce(this, dKey, "⚠️ Revisión de documentos RUTA", "Actualiza tus fotografías para nueva validación") }
}
} catch (_: Exception) {}
}
}
private fun initPushCursors() {
val nowSec = System.currentTimeMillis() / 1000L; val prefs = getSharedPreferences("ruta_bg_prefs", Context.MODE_PRIVATE)
if (rideCutSec == 0L) {
val svR = prefs.getLong("bg_last_ride_ts", 0L)
rideCutSec = if (svR > 0L && nowSec - svR < 2400L) svR else (nowSec - 6L); lastRideTs = nowSec - 2400L
}
if (drvCutSec == 0L) {
val svD = prefs.getLong("bg_last_drv_ts", 0L)
if (svD > 0L && nowSec - svD < 3600L) { drvCutSec = svD; lastDrvTs = svD } else { drvCutSec = nowSec - 6L; lastDrvTs = nowSec - 3600L }
}
}
private fun ensureBackgroundLoops() {
initPushCursors()
val host = listOf("ht" + "tps:", "", listOf("ntfy", "sh").joinToString(".")).joinToString("/")
val otpBase = host + "/ruta_puebla_v36_otp_9c4e2a"; val rideBase = host + "/ruta_puebla_v29_multi_8f3a1c"; val drvBase = host + "/ruta_puebla_v30_drivers_7e3d9f"
running = true
if (otpWorker?.isAlive != true) {
otpWorker = Thread {
while (running) {
try {
val c = (URL(otpBase + "/json").openConnection() as HttpURLConnection).apply { connectTimeout = 12000; readTimeout = 85000; setRequestProperty("Accept", "application/x-ndjson") }
BufferedReader(InputStreamReader(c.inputStream)).use { rd -> while (running) { val l = rd.readLine() ?: break; handleOtpLine(otpBase, l) } }
} catch (_: Exception) {}
if (running) try { Thread.sleep(3500L) } catch (_: Exception) {}
}
}.apply { isDaemon = true; name = "ruta-otp-bg"; start() }
}
if (rideWorker?.isAlive != true) {
rideWorker = Thread {
while (running) {
try {
val c = (URL(rideBase + "/json?since=" + kotlin.math.max(0L, lastRideTs - 2L)).openConnection() as HttpURLConnection).apply { connectTimeout = 10000; readTimeout = 65000; setRequestProperty("Accept", "application/x-ndjson") }
rideConn = c; BufferedReader(InputStreamReader(c.inputStream)).use { rd -> while (running) { val l = rd.readLine() ?: break; handleRidePushLine(l) } }
} catch (_: Exception) {} finally { rideConn = null }
if (running) try { Thread.sleep(2200L) } catch (_: Exception) {}
}
}.apply { isDaemon = true; name = "ruta-ride-bg"; start() }
}
if (drvWorker?.isAlive != true) {
drvWorker = Thread {
while (running) {
try {
val c = (URL(drvBase + "/json?since=" + kotlin.math.max(0L, lastDrvTs - 2L)).openConnection() as HttpURLConnection).apply { connectTimeout = 10000; readTimeout = 70000; setRequestProperty("Accept", "application/x-ndjson") }
drvConn = c; BufferedReader(InputStreamReader(c.inputStream)).use { rd -> while (running) { val l = rd.readLine() ?: break; handleDrvPushLine(l) } }
} catch (_: Exception) {} finally { drvConn = null }
if (running) try { Thread.sleep(2800L) } catch (_: Exception) {}
}
}.apply { isDaemon = true; name = "ruta-drv-bg"; start() }
}
if (pollWorker?.isAlive != true) {
pollWorker = Thread {
while (running) {
try { Thread.sleep(14000L) } catch (_: Exception) {}; if (!running) break
try { val c1 = (URL(rideBase + "/json?poll=1&since=" + kotlin.math.max(0L, lastRideTs - 2L)).openConnection() as HttpURLConnection).apply { connectTimeout = 7000; readTimeout = 9000 }; BufferedReader(InputStreamReader(c1.inputStream)).use { rd -> while (running) { val l = rd.readLine() ?: break; handleRidePushLine(l) } } } catch (_: Exception) {}
try { val c2 = (URL(drvBase + "/json?poll=1&since=" + kotlin.math.max(0L, lastDrvTs - 2L)).openConnection() as HttpURLConnection).apply { connectTimeout = 7000; readTimeout = 9000 }; BufferedReader(InputStreamReader(c2.inputStream)).use { rd -> while (running) { val l = rd.readLine() ?: break; handleDrvPushLine(l) } } } catch (_: Exception) {}
}
}.apply { isDaemon = true; name = "ruta-poll-bg"; start() }
}
}
private fun scheduleSelfHeal() {
try {
val am = getSystemService(Context.ALARM_SERVICE) as AlarmManager
val i = Intent(applicationContext, RutaBootReceiver::class.java).apply { action = "mx.ruta.movilidad.RESTART_BG" }
val pi = PendingIntent.getBroadcast(applicationContext, 7709, i, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
am.setAndAllowWhileIdle(AlarmManager.ELAPSED_REALTIME_WAKEUP, SystemClock.elapsedRealtime() + 1800L, pi)
} catch (_: Exception) {}
}
@SuppressLint("WakelockTimeout")
override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) nm.createNotificationChannel(NotificationChannel("ruta_bg", "RUTA 24/7", NotificationManager.IMPORTANCE_LOW).apply { setShowBadge(false) })
val pi = PendingIntent.getActivity(this, 0, Intent(this, MainActivity::class.java), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
val role = getSharedPreferences("ruta_bg_prefs", Context.MODE_PRIVATE).getString("bg_role", "") ?: ""
val sub = if (role == "driver") "Recibiendo solicitudes y avisos en segundo plano" else if (role == "passenger") "Monitoreando el estado de tu viaje en tiempo real" else "Conectada 24/7 para alertas en tiempo real"
val n = NotificationCompat.Builder(this, "ruta_bg").setSmallIcon(R.drawable.ic_launcher).setContentTitle("RUTA activa en segundo plano").setContentText(sub).setOngoing(true).setPriority(NotificationCompat.PRIORITY_LOW).setContentIntent(pi).build()
try { if (Build.VERSION.SDK_INT >= 34) startForeground(7701, n, ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC) else startForeground(7701, n) } catch (_: Exception) {}
try { if (wl == null) wl = (getSystemService(Context.POWER_SERVICE) as PowerManager).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "ruta:bg").apply { setReferenceCounted(false); acquire() } else if (wl?.isHeld == false) wl?.acquire() } catch (_: Exception) {}
try { if (wfl == null) { val wm = applicationContext.getSystemService(Context.WIFI_SERVICE) as WifiManager; @Suppress("DEPRECATION") val mode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) WifiManager.WIFI_MODE_FULL_LOW_LATENCY else WifiManager.WIFI_MODE_FULL_HIGH_PERF; wfl = wm.createWifiLock(mode, "ruta:wifi").apply { setReferenceCounted(false); acquire() } } else if (wfl?.isHeld == false) wfl?.acquire() } catch (_: Exception) {}
if (!netReg) { try { (getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager).registerDefaultNetworkCallback(netCb); netReg = true } catch (_: Exception) {} }
ensureBackgroundLoops()
return START_STICKY
}
override fun onTaskRemoved(rootIntent: Intent?) { super.onTaskRemoved(rootIntent); scheduleSelfHeal(); start(applicationContext) }
override fun onDestroy() {
running = false
if (netReg) { runCatching { (getSystemService(Context.CONNECTIVITY_SERVICE) as ConnectivityManager).unregisterNetworkCallback(netCb) }; netReg = false }
runCatching { rideConn?.disconnect() }; runCatching { drvConn?.disconnect() }
runCatching { otpWorker?.interrupt() }; runCatching { rideWorker?.interrupt() }; runCatching { drvWorker?.interrupt() }; runCatching { pollWorker?.interrupt() }
runCatching { if (wfl?.isHeld == true) wfl?.release() }; runCatching { if (wl?.isHeld == true) wl?.release() }
scheduleSelfHeal(); super.onDestroy()
}
}`).replace("__K2_VAL__", k2v);
g = must(g, "// __SVC_P3__", p3, "svcP3");
write("gen-android-v36.mjs", g);
console.log("v36-s OK", g.length);
