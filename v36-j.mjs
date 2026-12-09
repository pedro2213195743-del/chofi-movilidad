import fs from "node:fs";
const NL = `
`, read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8"), rep = (s, a, b) => s.split(a).join(b);
const must = (s, a, b, l) => { if (s.indexOf(a) === -1) throw new Error("Miss:" + l); return s.split(a).join(b); };
const after = (s, a, add, l) => must(s, a, a + add, l);
let g = read("gen-android-v36.mjs");
g = rep(rep(g, `versionCode = 23`, `versionCode = 24`), `versionName = "36.2.0"`, `versionName = "36.3.0"`);
g = must(g, `import java.security.SecureRandom` + NL + `import androidx.core.app.NotificationCompat`, `import java.security.SecureRandom; import android.location.Address; import android.location.Geocoder; import org.json.JSONArray; import org.json.JSONObject; import java.util.Locale` + NL + `import androidx.core.app.NotificationCompat`, "gImp");
const gBridge = `
private fun parseGmsAddress(a: Address, extraCols: List<String>): JSONObject {
val line0 = (a.getAddressLine(0) ?: "").trim()
val parts = line0.split(",").map { it.trim() }.filter { it.isNotBlank() }
var cp = (a.postalCode ?: "").trim()
var cpPartIdx = -1
for (idx in parts.indices) {
val tok5 = parts[idx].take(5)
if (tok5.length == 5 && tok5.all { it.isDigit() } && tok5[0] == '7') { if (cp.isBlank()) cp = tok5; cpPartIdx = idx; break }
}
var col = (a.subLocality ?: "").trim()
if (col.isBlank()) col = extraCols.firstOrNull { it.isNotBlank() } ?: ""
if (col.isBlank() && cpPartIdx >= 2) col = parts[cpPartIdx - 1]
if (col.isBlank()) {
val cityIdx = parts.indexOfFirst { it.contains("Puebla", true) || it.contains("Cholula", true) || it.contains("Cuautlancingo", true) || it.contains("Amozoc", true) }
if (cityIdx >= 2) col = parts[cityIdx - 1]
}
val th = (a.thoroughfare ?: "").trim(); val subTh = (a.subThoroughfare ?: "").trim(); val feat = (a.featureName ?: "").trim()
val isNumFeat = feat.all { it.isDigit() || it == '-' || it == ' ' }
val p0 = parts.firstOrNull() ?: ""
val p0IsPlace = parts.size >= 2 && p0.isNotBlank() && !p0.all { it.isDigit() } && (th.isBlank() || !p0.contains(th.take(5), true)) && !p0.equals(col, true)
val placeTitle = if (feat.isNotBlank() && !isNumFeat && !feat.equals(th, true) && !feat.equals(col, true) && !feat.equals(subTh, true)) feat else (if (p0IsPlace) p0 else "")
val isPoi = placeTitle.isNotBlank()
val st = if (th.isNotBlank()) (if (subTh.isNotBlank()) "$th #$subTh" else th) else (if (!isPoi && p0.isNotBlank()) p0 else (if (isPoi && parts.size >= 2 && parts[1] != col) parts[1] else ""))
val name = if (isPoi) placeTitle else st.ifBlank { feat.ifBlank { col.ifBlank { "Ubicación" } } }
val rawCity = (a.locality ?: a.subAdminArea ?: "Puebla").trim()
val city = if (rawCity.equals("Heroica Puebla de Zaragoza", true)) "Puebla" else rawCity
return JSONObject().put("ok", true).put("name", name).put("street", st).put("houseNum", subTh).put("colonia", col).put("cp", cp).put("city", city).put("fullLine", line0).put("isPoi", isPoi).put("lat", a.latitude).put("lng", a.longitude)
}
@Suppress("DEPRECATION")
@JavascriptInterface fun googleReverseJson(lat: Double, lng: Double): String = try {
val geo = Geocoder(context, Locale("es", "MX"))
val list = geo.getFromLocation(lat, lng, 6) ?: emptyList()
if (list.isEmpty()) "" else {
val cols = list.mapNotNull { it.subLocality?.trim() }.filter { it.isNotBlank() }
val best = list.firstOrNull { !it.thoroughfare.isNullOrBlank() } ?: list[0]
parseGmsAddress(best, cols).toString()
}
} catch (_: Exception) { "" }
@Suppress("DEPRECATION")
@JavascriptInterface fun googleSearchJson(query: String, biasLat: Double, biasLng: Double): String = try {
val q = query.trim()
if (q.length < 2) "[]" else {
val geo = Geocoder(context, Locale("es", "MX"))
val low = q.lowercase(Locale.ROOT)
val hasCity = low.contains("puebla") || low.contains("cholula") || low.contains("cuautlancingo") || low.contains("amozoc") || low.contains("atlixco")
val qPue = if (hasCity) q else "$q, Puebla, México"
val r1 = runCatching { geo.getFromLocationName(qPue, 10, biasLat - 0.18, biasLng - 0.20, biasLat + 0.18, biasLng + 0.20) ?: emptyList() }.getOrDefault(emptyList())
val r2 = runCatching { geo.getFromLocationName(q, 10, 18.85, -98.42, 19.22, -97.96) ?: emptyList() }.getOrDefault(emptyList())
val arr = JSONArray(); val seen = ArrayList<Pair<Double, Double>>(); var revCount = 0
for (a in (r1 + r2)) {
val la = a.latitude; val ln = a.longitude
if (kotlin.math.abs(la - 19.0414) > 0.65 || kotlin.math.abs(ln - (-98.2063)) > 0.65) continue
if (seen.any { kotlin.math.abs(it.first - la) < 0.00035 && kotlin.math.abs(it.second - ln) < 0.00035 }) continue
seen.add(Pair(la, ln))
var extraCols = emptyList<String>()
if (a.subLocality.isNullOrBlank() && revCount < 4) {
revCount++
extraCols = runCatching { (geo.getFromLocation(la, ln, 3) ?: emptyList()).mapNotNull { it.subLocality?.trim() }.filter { it.isNotBlank() } }.getOrDefault(emptyList())
}
arr.put(parseGmsAddress(a, extraCols))
if (arr.length() >= 10) break
}
arr.toString()
}
} catch (_: Exception) { "[]" }`;
g = after(g, `fun syncBackgroundSession(uid: String, role: String, appr: Boolean, onl: Boolean): Boolean { RutaKeepAliveService.start(context); return true }`, gBridge, "gBrAdd");
write("gen-android-v36.mjs", g);
console.log("v36-j OK", g.length);
