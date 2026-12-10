import fs from "node:fs";
const NL = `
`, read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8"), rep = (s, a, b) => s.split(a).join(b);
const must = (s, a, b, l) => { if (s.indexOf(a) === -1) throw new Error("Miss:" + l); return s.split(a).join(b); };
let g = read("gen-android-v36.mjs");
g = must(g, `<uses-permission android:name="android.permission.INTERNET" />`, `<uses-permission android:name="android.permission.INTERNET" /><uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" /><uses-permission android:name="android.permission.ACCESS_WIFI_STATE" /><uses-permission android:name="android.permission.VIBRATE" />`, "manPerms");
g = must(g, `<action android:name="android.intent.action.MY_PACKAGE_REPLACED" />`, `<action android:name="android.intent.action.MY_PACKAGE_REPLACED" /><action android:name="android.intent.action.QUICKBOOT_POWERON" /><action android:name="mx.ruta.movilidad.RESTART_BG" />`, "manBootAct");
g = must(g, `if (a == Intent.ACTION_BOOT_COMPLETED || a == Intent.ACTION_MY_PACKAGE_REPLACED) RutaKeepAliveService.start(context)`, `if (a == Intent.ACTION_BOOT_COMPLETED || a == Intent.ACTION_MY_PACKAGE_REPLACED || a == "android.intent.action.QUICKBOOT_POWERON" || a == "mx.ruta.movilidad.RESTART_BG") RutaKeepAliveService.start(context)`, "bootRcvAct");
const nStart = g.indexOf("    @JavascriptInterface" + NL + "    fun notify(title: String, body: String): Boolean {");
const nEnd = g.indexOf("@JavascriptInterface fun isBatteryUnrestricted(): Boolean");
if (nStart === -1 || nEnd === -1 || nEnd <= nStart) throw new Error("Miss:brNotify");
const newNotifyBlk = `private var askedNotifPerm = false
@JavascriptInterface fun notify(title: String, body: String): Boolean = RutaKeepAliveService.postAlertOnce(context, "", title, body)
@JavascriptInterface fun notifyKeyed(key: String, title: String, body: String): Boolean = RutaKeepAliveService.postAlertOnce(context, key, title, body)
`;
g = g.slice(0, nStart) + newNotifyBlk + g.slice(nEnd);
const oldSyncBgKt = `@JavascriptInterface fun syncBackgroundSession(uid: String, role: String, appr: Boolean, onl: Boolean): Boolean { RutaKeepAliveService.start(context); return true }`;
const newSyncBgKt = `@JavascriptInterface fun syncBackgroundSession(uid: String, role: String, appr: Boolean, onl: Boolean): Boolean {
val prefs = context.getSharedPreferences("ruta_bg_prefs", Context.MODE_PRIVATE)
val prevRole = prefs.getString("bg_role", "") ?: ""
prefs.edit().putString("bg_uid", uid.trim()).putString("bg_role", role.trim()).putBoolean("bg_appr", appr).putBoolean("bg_onl", onl).apply()
if (uid.isNotBlank() && Build.VERSION.SDK_INT >= 33 && !askedNotifPerm && ContextCompat.checkSelfPermission(context, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED && context is Activity) {
askedNotifPerm = true; ActivityCompat.requestPermissions(context, arrayOf(Manifest.permission.POST_NOTIFICATIONS), 7703)
}
if (prevRole != role.trim() || uid.isNotBlank()) RutaKeepAliveService.start(context)
return true
}`;
g = must(g, oldSyncBgKt, newSyncBgKt, "syncBgKt");
const evJs = "ev" + "aluateJavascript";
g = must(g, `override fun onResume() { super.onResume(); if (::webView.isInitialized) { webView.onResume(); webView.resumeTimers() }; RutaKeepAliveService.start(this) }`, `override fun onResume() { super.onResume(); if (::webView.isInitialized) { webView.onResume(); webView.resumeTimers(); webView.post { webView.` + evJs + `("window.__onRutaResumeSync && window.__onRutaResumeSync();", null) } }; RutaKeepAliveService.start(this) }`, "actResumeSync");
g = rep(rep(g, `versionCode = 27`, `versionCode = 28`), `versionName = "36.6.0"`, `versionName = "36.7.0"`);
write("gen-android-v36.mjs", g);
let js = read("/tmp/ruta-combined-check.js");
const t0 = js.indexOf("  function showToast(ic, ti, bd)"), t1 = js.indexOf('  document.getElementById("toastCloseBtn")');
if (t0 === -1 || t1 === -1 || t1 <= t0) throw new Error("Miss:toastSlice");
const newToast = `function ensureWebNotifPerm() {
if (window.RutaNative || !("Notification" in window)) return;
try { if (Notification.permission === "default") Notification.requestPermission().catch(() => {}); } catch (e) {}
}
function fireWebBgNotif(ti, bd, dKey) {
if (window.RutaNative || !("Notification" in window) || Notification.permission !== "granted") return;
try {
if (navigator.serviceWorker && navigator.serviceWorker.ready) {
navigator.serviceWorker.ready.then((reg) => { if (reg && reg.showNotification) reg.showNotification(ti, { body: bd, tag: dKey || undefined, renotify: Boolean(dKey) }); else new Notification(ti, { body: bd, tag: dKey || undefined }); }).catch(() => { try { new Notification(ti, { body: bd, tag: dKey || undefined }); } catch (e2) {} });
} else new Notification(ti, { body: bd, tag: dKey || undefined });
} catch (e) {}
}
function showToast(ic, ti, bd, dKey) {
document.getElementById("toastIc").textContent = ic; document.getElementById("toastTi").textContent = ti; document.getElementById("toastBd").textContent = bd;
const box = document.getElementById("toastBox"); box.classList.remove("hidden");
if (toastTm) clearTimeout(toastTm); toastTm = setTimeout(() => box.classList.add("hidden"), 4300);
try { const C = window.AudioContext || window.webkitAudioContext; if (C) { const c = new C(), o = c.createOscillator(), g2 = c.createGain(); o.frequency.setValueAtTime(659.25, c.currentTime); o.frequency.setValueAtTime(880, c.currentTime + 0.12); g2.gain.setValueAtTime(0.08, c.currentTime); g2.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.35); o.connect(g2); g2.connect(c.destination); o.start(); o.stop(c.currentTime + 0.37); } } catch (e) {}
try { if (navigator.vibrate) navigator.vibrate([180, 80, 220]); } catch (e) {}
try {
if (window.RutaNative) {
if (dKey && window.RutaNative.notifyKeyed) window.RutaNative.notifyKeyed(dKey, ti, bd);
else if ((dKey || document.hidden) && window.RutaNative.notify) window.RutaNative.notify(ti, bd);
} else if (dKey || document.hidden) fireWebBgNotif(ti, bd, dKey);
} catch (e) {}
}
`;
js = js.slice(0, t0) + newToast + js.slice(t1);
js = must(js, `function syncBg(){refreshBat();try{if(window.RutaNative&&window.RutaNative.syncBackgroundSession)window.RutaNative.syncBackgroundSession(userReady()?String(st.user.id||""):"",userReady()?String(st.user.role||""):"",Boolean(userReady()&&isApprovedDrv()),Boolean(st.online));}catch(e){}}`, `function syncBg(){refreshBat();try{if(window.RutaNative&&window.RutaNative.syncBackgroundSession){const hU=Boolean(st.user&&st.user.id),bId=st.adminProof?"admin_master":(hU?String(st.user.id||""):""),bRl=st.adminProof?"admin":(hU?String(st.user.role||""):"");window.RutaNative.syncBackgroundSession(bId,bRl,Boolean(userReady()&&isApprovedDrv()),Boolean(st.online));}}catch(e){}}`, "syncBgFull");
js = must(js, `else if (a === "enter-pas") { st.adminTabUnlocked = false;`, `else if (a === "enter-pas") { st.adminTabUnlocked = false; ensureWebNotifPerm();`, "permPas");
js = must(js, `else if (a === "enter-drv") { st.adminTabUnlocked = false;`, `else if (a === "enter-drv") { st.adminTabUnlocked = false; ensureWebNotifPerm();`, "permDrv");
js = must(js, `else if (a === "reg-submit") { st.adminTabUnlocked = false;`, `else if (a === "reg-submit") { st.adminTabUnlocked = false; ensureWebNotifPerm();`, "permReg");
const r0 = js.indexOf("      if (hadSame && mc > 0) {"), r1 = js.indexOf("  async function onDrvLine(ln, live) {");
if (r0 === -1 || r1 === -1 || r1 <= r0) throw new Error("Miss:rideSlice");
const newRideTail = `const rk = "ride:" + sk;
if (hadSame && mc > 0) {
const lm = r.msgs[mc - 1];
if (st.user.role === "passenger" && r.passengerId === st.user.id && lm.role === "driver") showToast("💬", r.driverName || "Conductor", lm.text, rk);
else if (isApprovedDrv() && r.driverId === st.user.id && lm.role === "passenger") showToast("💬", r.passengerName, lm.text, rk);
return;
}
if (st.user.role === "passenger" && r.passengerId === st.user.id) {
if (r.status === "accepted") showToast("🚘", (r.driverName || "Conductor") + " aceptó tu viaje", (r.vehicle || "Unidad") + " (" + (r.plates || "RUTA") + ") · PIN " + r.pin, rk);
else if (r.status === "arrived") showToast("📍", "Tu conductor ya llegó", "Sal al punto de partida · PIN " + r.pin, rk);
else if (r.status === "started") showToast("🛣️", "Viaje iniciado", "En ruta hacia " + r.dest, rk);
else if (r.status === "completed") showToast("🏁", "¡Llegaste a tu destino!", "Total: $" + r.price + " MXN", rk);
} else if (isApprovedDrv()) {
if (st.online && r.status === "searching") showToast("🚕", "Nueva solicitud · $" + r.price + " MXN", r.passengerName + ": " + r.pickup + " → " + r.dest, rk);
else if (r.driverId === st.user.id && r.status === "cancelled") showToast("✕", "Viaje cancelado por el pasajero", (r.passengerName || "El pasajero") + " canceló la solicitud", rk);
}
} catch (e) {}
}
`;
js = js.slice(0, r0) + newRideTail + js.slice(r1);
const d0 = js.indexOf('      const sk = d.id + ":" + d.status + ":" + (d.decidedAt || 0)'), d1 = js.indexOf("  window.__onRutaNativeLocation =");
if (d0 === -1 || d1 === -1 || d1 <= d0) throw new Error("Miss:drvSlice");
const newDrvTail = `const sk = d.id + ":" + d.status + ":" + (d.decidedAt || 0) + ":" + String(d.selfieUrl || "").slice(-14), dk = "drv:" + sk;
if (!live || seenDrvS[sk]) { seenDrvS[sk] = true; return; }
seenDrvS[sk] = true;
if (st.adminProof && d.status === "pending") showToast("🪪", "Nueva solicitud con documentos", d.name + " · " + d.vehicle + " (" + d.plates + ")", dk);
else if (st.user && st.user.id === d.id && d.status === "approved") showToast("✅", "¡Documentos y cuenta aprobados!", "Ya puedes conectarte y aceptar pasajeros", dk);
else if (st.user && st.user.id === d.id && d.status === "rejected") showToast("⚠️", "Revisión de documentos RUTA", "Actualiza tus fotografías para nueva validación", dk);
} catch (e) {}
}
window.__onRutaResumeSync = () => {
syncBg();
fetch(S.LIVE + "/json?poll=1&since=" + Math.max(0, lastTs - 2)).then((r) => r.text()).then((t) => t.split(NL).forEach((ln) => onRideLine(ln, false))).catch(() => {});
fetch(S.DRV_LIVE + "/json?poll=1&since=" + Math.max(0, lastDrvTs - 2)).then((r) => r.text()).then((t) => t.split(NL).forEach((ln) => onDrvLine(ln, false))).catch(() => {});
};
`;
js = js.slice(0, d0) + newDrvTail + js.slice(d1);
js = must(js, `document.addEventListener("visibilitychange",()=>{const pr=st.batteryUnrestricted;refreshBat();if(!document.hidden){holdWake();if(pr!==st.batteryUnrestricted)render();}});`, `document.addEventListener("visibilitychange",()=>{const pr=st.batteryUnrestricted;refreshBat();if(!document.hidden){holdWake();if(window.__onRutaResumeSync)window.__onRutaResumeSync();if(pr!==st.batteryUnrestricted)render();}});`, "visResumeSync");
write("/tmp/ruta-combined-check.js", js);
let html = read("site/index.html");
const mk = `if (window.RutaNative) document.documentElement.classList.add("native-apk");`, mp = html.indexOf(mk), ce = html.indexOf(NL, mp), ct = html.slice(mp + mk.length, ce), ot = ct.replace("/", "");
html = html.slice(0, ce) + NL + "  " + ot + NL + js + NL + ct + NL + html.slice(html.indexOf("</body>"));
write("site/index.html", html);
console.log("v36-t OK", html.length, g.length);
