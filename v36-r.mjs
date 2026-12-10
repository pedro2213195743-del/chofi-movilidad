import fs from "node:fs";
const read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8");
const must = (s, a, b, l) => { if (s.indexOf(a) === -1) throw new Error("Miss:" + l); return s.split(a).join(b); };
let g = read("gen-android-v36.mjs"), eSrc = read("v36-e.mjs");
const o0 = eSrc.indexOf("private fun postAck("), o1 = eSrc.indexOf("private fun ensureOtpRelayLoop()");
if (o0 === -1 || o1 === -1 || o1 <= o0) throw new Error("Miss:otpSlice");
const p2 = eSrc.slice(o0, o1) + `private fun handleRidePushLine(ln: String) {
if (ln.isBlank()) return
synchronized(rideLock) {
try {
val env = JSONObject(ln); if (env.optString("event") != "message") return
val eid = env.optString("id", ""); val et = env.optLong("time", 0L); val prefs = getSharedPreferences("ruta_bg_prefs", Context.MODE_PRIVATE)
if (et > lastRideTs) { lastRideTs = et; prefs.edit().putLong("bg_last_ride_ts", et).apply() }
if (eid.isNotBlank()) { if (seenRideEnv.containsKey(eid)) return; seenRideEnv[eid] = et; if (seenRideEnv.size > 280) seenRideEnv.keys.firstOrNull()?.let { seenRideEnv.remove(it) } }
val raw = env.optString("message", ""); if (raw.isBlank()) return
val r = JSONObject(raw); val rid = r.optString("id", ""); val st = r.optString("status", ""); if (rid.isBlank() || st.isBlank()) return
val upd = r.optLong("updatedAt", 0L); val prevUpd = rideUpdMap[rid] ?: 0L; if (upd > 0L && prevUpd > 0L && upd < prevUpd) return
val msgs = r.optJSONArray("msgs"); val mc = msgs?.length() ?: 0; val prevSt = rideStatMap[rid]; val prevMc = rideMcMap[rid] ?: -1
rideStatMap[rid] = st; rideMcMap[rid] = mc; if (upd > 0L) rideUpdMap[rid] = upd
if (rideStatMap.size > 240) rideStatMap.keys.firstOrNull()?.let { k -> rideStatMap.remove(k); rideMcMap.remove(k); rideUpdMap.remove(k) }
if (et > 0L && et < rideCutSec) return
val uid = prefs.getString("bg_uid", "") ?: ""; val role = prefs.getString("bg_role", "") ?: ""
val appr = prefs.getBoolean("bg_appr", false); val onl = prefs.getBoolean("bg_onl", true); if (uid.isBlank() || role.isBlank()) return
val dKey = "ride:" + rid + ":" + st + ":" + mc
val lastMsgIdTs = if (mc > 0) (msgs?.optJSONObject(mc - 1)?.optString("id", "")?.removePrefix("m")?.toLongOrNull() ?: 0L) else 0L
if (mc > 0 && ((prevSt == st && (prevMc < 0 || mc > prevMc)) || (prevSt == null && lastMsgIdTs > System.currentTimeMillis() - 45000L))) {
val lm = msgs?.optJSONObject(mc - 1)
if (lm != null) {
val mRole = lm.optString("role", ""); val mTxt = lm.optString("text", "")
if (role == "passenger" && r.optString("passengerId") == uid && mRole == "driver") postAlertOnce(this, dKey, "💬 " + r.optString("driverName", "Conductor"), mTxt)
else if (role == "driver" && appr && r.optString("driverId") == uid && mRole == "passenger") postAlertOnce(this, dKey, "💬 " + r.optString("passengerName", "Pasajero"), mTxt)
}
return
}
if (role == "passenger" && r.optString("passengerId") == uid) {
if (st == "accepted") postAlertOnce(this, dKey, "🚘 " + r.optString("driverName", "Conductor") + " aceptó tu viaje", r.optString("vehicle", "Unidad") + " (" + r.optString("plates", "RUTA") + ") · PIN " + r.optString("pin", ""))
else if (st == "arrived") postAlertOnce(this, dKey, "📍 Tu conductor ya llegó", "Sal al punto de partida · PIN " + r.optString("pin", ""))
else if (st == "started") postAlertOnce(this, dKey, "🛣️ Viaje iniciado", "En ruta hacia " + r.optString("dest", "tu destino"))
else if (st == "completed") postAlertOnce(this, dKey, "🏁 ¡Llegaste a tu destino!", "Total: $" + r.optString("price", "0") + " MXN")
} else if (role == "driver" && appr) {
if (onl && st == "searching") postAlertOnce(this, dKey, "🚕 Nueva solicitud · $" + r.optString("price", "0") + " MXN", r.optString("passengerName", "Pasajero") + ": " + r.optString("pickup", "") + " → " + r.optString("dest", ""))
else if (r.optString("driverId") == uid && st == "cancelled") postAlertOnce(this, dKey, "✕ Viaje cancelado por el pasajero", r.optString("passengerName", "El pasajero") + " canceló la solicitud")
}
} catch (_: Exception) {}
}
}
// __SVC_P3__`;
g = must(g, "// __SVC_P2__", p2, "svcP2");
write("gen-android-v36.mjs", g);
console.log("v36-r OK", g.length);
