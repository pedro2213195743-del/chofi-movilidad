import fs from "node:fs";
const NL = `
`, BT = "`", read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8"), rep = (s, a, b) => s.split(a).join(b);
const must = (s, a, b, l) => { if (s.indexOf(a) === -1) throw new Error("Miss:" + l); return s.split(a).join(b); };
const after = (s, a, add, l) => must(s, a, a + add, l);
let js = read("/tmp/ruta-combined-check.js");
js = must(js, `const col = sanitizeColonia(ad.neighbourhood || ad.quarter, ad.suburb || ad.residential);`, `const col = pickBestColonia([ad.neighbourhood, ad.residential, ad.suburb, ad.quarter, ad.city_district]);`, "nomCol");
js = must(js, `const normRoadTitle = (!isPoi && parsed.pueDigits && pueNumStreet) ? pueNumStreet : road;`, `const candIsPriv = normStr(road).indexOf("privada") !== -1 || normStr(road).indexOf("cerrada") !== -1 || normStr(road).indexOf("retorno") !== -1; const normRoadTitle = (!isPoi && parsed.pueDigits && pueNumStreet) ? (candIsPriv && !parsed.isPrivada ? road : pueNumStreet) : road;`, "nomPriv");
js = must(js, `scoreBoost: (boost || 0) + (matchedOsmDoor ? 78 : (isPoi ? 28 : 10)), verifiedCol: false`, `scoreBoost: (boost || 0) + (matchedOsmDoor ? 82 : (isPoi ? 28 : 18)) + (parsed.pueDigits ? (parsed.isPrivada === candIsPriv ? 22 : -18) : 0), verifiedCol: Boolean((ad.neighbourhood && !isMunicipalOnly(ad.neighbourhood)) || (col && !isMacroJunta(col))), altCols: collectAltCols([ad.neighbourhood, ad.residential, ad.suburb, ad.quarter])`, "nomVer");
js = must(js, `const col = sanitizeColonia(pr.suburb || pr.locality, pr.district);`, `const col = pickBestColonia([pr.locality, pr.suburb, pr.district]);`, "phCol");
js = must(js, `scoreBoost: matchedPhotonDoor ? 74 : (isPoi ? 24 : 10), verifiedCol: false`, `scoreBoost: matchedPhotonDoor ? 78 : (isPoi ? 24 : 16), verifiedCol: Boolean(col && !isMacroJunta(col)), altCols: collectAltCols([pr.locality, pr.suburb, pr.district])`, "phVer");
js = must(js, `verifiedCol: Boolean(nbrhd && !isBroadDistrict(nbrhd))`, `verifiedCol: Boolean(col && !isMacroJunta(col)), altCols: collectAltCols([nbrhd, at.District])`, "arcVer");
js = must(js, `limit=8&q=" + encodeURIComponent(qNomSpaced)`, `limit=15&q=" + encodeURIComponent(qNomSpaced)`, "nomLim");
js = must(js, `"&lat=" + b.lat + "&lon=" + b.lng + "&limit=6"`, `"&lat=" + refPt.lat + "&lon=" + refPt.lng + "&limit=12"`, "phLim");
js = must(js, `arcStructUrl(streetCompactNum, colonia)`, `arcStructUrl(streetCompactNum, colonia, cpFilter)`, "stCp1");
js = after(js, `parseNomItem(it, 24))).catch(() => {}),`, ` (anchors.length && pueNumStreet ? fetchQuick(P + NM + "/search?format=jsonv2&addressdetails=1&countrycodes=mx&accept-language=es&viewbox=" + viewbox + "&bounded=1&limit=12&q=" + encodeURIComponent(pueNumStreet + ", Puebla"), 2600).then((r) => r.json()).then((arr) => Array.isArray(arr) && arr.forEach((it) => parseNomItem(it, 34))).catch(() => {}) : Promise.resolve()),`, "nomBnd");
js = must(js, `arcStructUrl(streetSpacedNum, colonia)`, `arcStructUrl(streetSpacedNum, colonia, cpFilter)`, "stCp2");
js = must(js, `const arc = await fetchArcColonia(lat, lng);`, `const arc = await fetchDualReverse(lat, lng);`, "blkDual");
js = must(js, `precision: 2, scoreBoost: 92, verifiedCol: Boolean(finalCol)`, `precision: 2, scoreBoost: (colonia || cpFilter) ? 62 : 84, verifiedCol: Boolean(finalCol), altCols: arc.altCols || []`, "blkSc");
const poolStart = js.indexOf(`let pool = rawItems;`);
const searchEnd = js.indexOf(`return finalClean.slice(0, 5); }`, poolStart);
if (poolStart === -1 || searchEnd === -1) throw new Error("Miss:poolBlk");
const newPoolLogic = `if (!rawItems.length && anchors.length) {
anchors.forEach((a, idx) => {
const baseT = streetBase ? (houseNum ? streetBase + " #" + houseNum : streetBase) : formatColoniaLabel(a.col || colonia);
const h = buildHit(baseT, "", "", a.col || colonia, a.cp || cpFilter, "Puebla", a.lat, a.lng, b, houseNum ? "exact" : "street", "Zona verificada de la colonia");
rawItems.push(Object.assign({}, h, { precision: 1, scoreBoost: 70 - idx * 5, verifiedCol: true, altCols: [a.col || colonia] }));
});
}
const qTokens = splitSpaces(normStr(streetBase || q)).filter((t) => (t.length >= 2 || /^[a-z]$/.test(t)) && GENERIC_ST_WORDS.indexOf(t) === -1);
const colNorm = normStr(colonia);
const scored = rawItems.map((it) => {
const nName = normStr(it.name), nCol = normStr(it.colonia), nSub = normStr(it.sub);
const allC = (it.altCols && it.altCols.length) ? it.altCols.concat([it.colonia]) : [it.colonia];
let score = it.scoreBoost || 0, matchedTokens = 0;
qTokens.forEach((tk) => { if (nName.indexOf(tk) !== -1) { score += 26; matchedTokens++; } else if (nSub.indexOf(tk) !== -1 || nCol.indexOf(tk) !== -1) { score += 12; matchedTokens++; } });
if (qTokens.length > 0 && matchedTokens === qTokens.length) score += 24;
const nearAnc = anchors.length ? Math.min.apply(null, anchors.map((a) => distKm(a.lat, a.lng, it.lat, it.lng))) : 999;
if (cpFilter) { if (it.cp === cpFilter) score += 190; else if (nearAnc <= 1.8) score += 110; else score -= 120; }
if (colNorm) {
if (colMatchesTarget(allC, colNorm)) score += 185;
else if (nearAnc <= 1.6) score += 125;
else if (nearAnc <= 2.8) score += 35;
else score -= 145;
}
if (it.verifiedCol) score += 22; else if (it.colonia) score += 10;
const d = distKm(b.lat, b.lng, it.lat, it.lng);
score -= Math.min(36, d * (colNorm || cpFilter ? 0.5 : 1.3));
return { it: it, score: score };
});
scored.sort((a, b2) => b2.score - a.score);
const topUnique = [];
for (let i = 0; i < scored.length; i++) {
const cand = scored[i].it, cKey = canonPlaceKey(cand.name), cCol = normStr(cleanColToken(cand.colonia));
const isDup = topUnique.some((u) => {
const uKey = canonPlaceKey(u.name), uCol = normStr(cleanColToken(u.colonia)), d = distKm(u.lat, u.lng, cand.lat, cand.lng);
if (d < 0.08 && uKey === cKey) return true;
if (uKey && uKey === cKey && uCol && cCol && uCol === cCol && d < 0.45) return true;
return false;
});
if (!isDup) topUnique.push(cand);
if (topUnique.length >= 10) break;
}
await Promise.allSettled(topUnique.map(async (it) => {
if (it.verifiedCol && it.colonia && it.cp) return;
const info = await fetchDualReverse(it.lat, it.lng);
const keepSpecific = (it.colonia && !isMacroJunta(it.colonia)) ? it.colonia : "";
const bestCol = keepSpecific || info.col || it.colonia;
const bestCp = it.cp || info.cp;
if (bestCol || bestCp) {
const reb = buildHit(it.name, it.street || "", "", bestCol, bestCp, info.city || "Puebla", it.lat, it.lng, b, it.kind, it.crossRef || "");
it.colonia = reb.colonia; it.cp = reb.cp; it.sub = reb.sub; it.fullLabel = reb.fullLabel;
}
}));
if (colNorm || cpFilter) {
topUnique.sort((a, b2) => {
const aOk = (colNorm && colMatchesTarget([a.colonia].concat(a.altCols || []), colNorm)) || (cpFilter && a.cp === cpFilter) ? 1 : 0;
const bOk = (colNorm && colMatchesTarget([b2.colonia].concat(b2.altCols || []), colNorm)) || (cpFilter && b2.cp === cpFilter) ? 1 : 0;
return bOk - aOk;
});
}
const finalClean = [];
for (let i = 0; i < topUnique.length; i++) {
const it = topUnique[i], k = canonPlaceKey(it.name), c = normStr(cleanColToken(it.colonia));
const dup = finalClean.some((u) => canonPlaceKey(u.name) === k && normStr(cleanColToken(u.colonia)) === c && distKm(u.lat, u.lng, it.lat, it.lng) < 0.5);
if (!dup) finalClean.push({ name: it.name, street: it.street || "", crossRef: it.crossRef || "", colonia: it.colonia, cp: it.cp, kind: it.kind || "street", precision: it.precision || 1, sub: it.sub, fullLabel: it.fullLabel, lat: it.lat, lng: it.lng });
}
return finalClean.slice(0, 10); }`;
js = js.slice(0, poolStart) + newPoolLogic + js.slice(searchEnd + `return finalClean.slice(0, 5); }`.length);
write("/tmp/ruta-combined-check.js", js);
let g = read("gen-android-v36.mjs");
g = rep(rep(g, `versionCode = 22`, `versionCode = 23`), `versionName = "36.1.0"`, `versionName = "36.2.0"`);
g = after(g, `<uses-permission android:name="android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS" />`, NL + `    <uses-permission android:name="android.permission.RECEIVE_BOOT_COMPLETED" />`, "bootPerm");
g = must(g, `android:foregroundServiceType="dataSync" /></application>`, `android:foregroundServiceType="dataSync" /><receiver android:name=".RutaBootReceiver" android:enabled="true" android:exported="true"><intent-filter><action android:name="android.intent.action.BOOT_COMPLETED" /><action android:name="android.intent.action.MY_PACKAGE_REPLACED" /></intent-filter></receiver></application>`, "bootRcv");
const bootKt = `package mx.ruta.movilidad
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
class RutaBootReceiver : BroadcastReceiver() {
override fun onReceive(context: Context, intent: Intent?) {
val a = intent?.action ?: ""
if (a == Intent.ACTION_BOOT_COMPLETED || a == Intent.ACTION_MY_PACKAGE_REPLACED) RutaKeepAliveService.start(context)
}
}`;
g = must(g, `write("app/src/main/java/mx/ruta/movilidad/MainActivity.kt"`, 'write("app/src/main/java/mx/ruta/movilidad/RutaBootReceiver.kt", ' + BT + bootKt + BT + ');' + NL + `write("app/src/main/java/mx/ruta/movilidad/MainActivity.kt"`, "bootKt");
write("gen-android-v36.mjs", g);
console.log("v36-h OK", js.length, g.length);
