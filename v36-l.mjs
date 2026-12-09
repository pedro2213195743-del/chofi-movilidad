import fs from "node:fs";
const NL = `
`, read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8");
const must = (s, a, b, l) => { if (s.indexOf(a) === -1) throw new Error("Miss:" + l); return s.split(a).join(b); };
let js = read("/tmp/ruta-combined-check.js");
const gmapsPart2 = `const west = (b.lng - 0.26).toFixed(4), south = (b.lat - 0.22).toFixed(4), east = (b.lng + 0.26).toFixed(4), north = (b.lat + 0.22).toFixed(4);
const extent = west + "," + south + "," + east + "," + north, viewbox = west + "," + north + "," + east + "," + south;
const arcFields = "Addr_type,Match_addr,ShortLabel,StAddr,AddNum,StName,Nbrhd,District,City,Subregion,Postal,PlaceName,Type";
const arcUrl = (txt, mk) => P + AG + "/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?SingleLine=" + encodeURIComponent(txt) + "&location=" + b.lng + "," + b.lat + "&searchExtent=" + extent + (mk ? "&magicKey=" + encodeURIComponent(mk) : "") + "&countryCode=MEX&langCode=ES&outSR=4326&forStorage=false&outFields=" + arcFields + "&maxLocations=12&f=json";
const parseArc = (c, boost) => {
if (!c || !c.location) return;
const at = c.attributes || {}, lat = Number(c.location.y), lng = Number(c.location.x);
const stName = String(at.StName || "").trim(), addNum = String(at.AddNum || "").trim(), stAddr = String(at.StAddr || "").trim(), pName = String(at.PlaceName || "").trim(), addrType = String(at.Addr_type || "");
if (["Postal", "Admin"].indexOf(addrType) !== -1 && streetBase.length >= 4) return;
const isPoi = Boolean(addrType === "POI" || (pName && normStr(pName) !== normStr(stName) && normStr(pName) !== normStr(stAddr)));
if (!isPoi && streetBase.length >= 2 && !streetMatchesQuery(stName || stAddr || String(at.Match_addr || "").split(",")[0], parsed)) return;
const title = isPoi ? pName : (parsed.pueDigits && pueNumStreet ? (addNum ? pueNumStreet + " #" + addNum : pueNumStreet) : (addNum && stName ? stName + " #" + addNum : (stAddr || stName || pName)));
if (!title) return;
const mDoor = Boolean(numFirst && addNum && addNum.toLowerCase() === numFirst.toLowerCase());
pushCand(title, isPoi ? (addNum && stName ? stName + " #" + addNum : stAddr) : "", (addNum || isPoi) ? "" : houseNum, pickBestColonia([at.Nbrhd, at.District]), String(at.Postal || "").trim(), cleanCity(at.City || at.Subregion || "Puebla"), lat, lng, isPoi ? "poi" : ((mDoor || houseNum) ? "exact" : "street"), isPoi ? 3 : (mDoor ? 3 : 1), boost + (isPoi ? 75 : (mDoor ? 80 : 20)), false);
};
const qFullPue = [fullRaw, cityHint].filter(Boolean).join(", "), qStPue = [[pueNumStreet, numFirst].filter(Boolean).join(" ") || fullRaw, colonia, cityHint].filter(Boolean).join(", ");
jobs.push(
fetchQuick(P + AG + "/arcgis/rest/services/World/GeocodeServer/suggest?text=" + encodeURIComponent(fullRaw) + "&location=" + b.lng + "," + b.lat + "&searchExtent=" + extent + "&countryCode=MEX&category=POI,Point+Address,Street+Address,Street+Name&maxSuggestions=8&f=json", 2600).then((r) => r.json()).then(async (sj) => {
const sugs = ((sj && sj.suggestions) || []).filter((s) => s && s.text && s.magicKey && !s.isCollection).slice(0, 6);
await Promise.all(sugs.map((s, idx) => fetchQuick(arcUrl(s.text, s.magicKey), 2400).then((r) => r.json()).then((cj) => ((cj && cj.candidates) || []).slice(0, 1).forEach((c) => parseArc(c, 68 - idx * 3))).catch(() => {})));
}).catch(() => {}),
fetchQuick(arcUrl(qStPue), 2600).then((r) => r.json()).then((j) => ((j && j.candidates) || []).forEach((c) => parseArc(c, 52))).catch(() => {}),
fetchQuick(P + PH + "/api/?q=" + encodeURIComponent(qFullPue) + "&lat=" + b.lat + "&lon=" + b.lng + "&limit=12", 2600).then((r) => r.json()).then((pj) => (((pj && pj.features) || [])).forEach((f) => {
const coords = f && f.geometry && f.geometry.coordinates, pr = (f && f.properties) || {};
if (!Array.isArray(coords) || coords.length < 2 || (pr.countrycode && String(pr.countrycode).toUpperCase() !== "MX")) return;
const lng = Number(coords[0]), lat = Number(coords[1]), road = String(pr.street || "").trim(), pNum = String(pr.housenumber || "").trim(), pName = String(pr.name || "").trim(), osmK = normStr(pr.osm_key || "");
const isPoi = Boolean((pName && POI_CATS.indexOf(osmK) !== -1) || (pName && (!road || normStr(pName) !== normStr(road)) && !parsed.pueDigits));
if (!isPoi && streetBase.length >= 2 && !streetMatchesQuery(road || pName, parsed)) return;
const title = isPoi ? pName : ((parsed.pueDigits && pueNumStreet) ? (pNum ? pueNumStreet + " #" + pNum : pueNumStreet) : (road ? (pNum ? road + " #" + pNum : road) : pName));
if (!title) return;
const mDoor = Boolean(numFirst && pNum && pNum.toLowerCase() === numFirst.toLowerCase());
pushCand(title, isPoi && road ? (pNum ? road + " #" + pNum : road) : "", (!isPoi && !pNum && road) ? houseNum : "", pickBestColonia([pr.locality, pr.suburb, pr.district]), String(pr.postcode || "").trim(), cleanCity(pr.city || "Puebla"), lat, lng, isPoi ? "poi" : ((pNum || houseNum) ? "exact" : "street"), isPoi ? 3 : (mDoor ? 3 : 1), isPoi ? 82 : (mDoor ? 76 : 22), false);
})).catch(() => {}),
fetchQuick(P + NM + "/search?format=jsonv2&addressdetails=1&countrycodes=mx&accept-language=es&viewbox=" + viewbox + "&bounded=1&limit=12&q=" + encodeURIComponent(qFullPue), 2700).then((r) => r.json()).then((arr) => Array.isArray(arr) && arr.forEach((it) => {
const ad = it.address || {}, road = String(ad.road || ad.pedestrian || ad.residential || "").trim(), osmNum = String(ad.house_number || "").trim();
const cat = normStr(it.category || it.class || ""), poiName = String(it.name || ad.mall || ad.shop || ad.amenity || ad.tourism || ad.building || ad.hospital || "").trim();
const isPoi = Boolean((poiName && POI_CATS.indexOf(cat) !== -1) || (poiName && (!road || normStr(poiName) !== normStr(road)) && cat !== "highway" && !parsed.pueDigits));
if (!isPoi && streetBase.length >= 2 && !streetMatchesQuery(road || poiName, parsed)) return;
const title = isPoi ? poiName : ((parsed.pueDigits && pueNumStreet) ? (osmNum ? pueNumStreet + " #" + osmNum : pueNumStreet) : (road ? (osmNum ? road + " #" + osmNum : road) : poiName));
if (!title) return;
const mDoor = Boolean(numFirst && osmNum && osmNum.toLowerCase() === numFirst.toLowerCase());
pushCand(title, isPoi && road ? (osmNum ? road + " #" + osmNum : road) : "", (!isPoi && !osmNum && road) ? houseNum : "", pickBestColonia([ad.neighbourhood, ad.residential, ad.suburb, ad.quarter]), String(ad.postcode || "").trim(), cleanCity(ad.city || ad.town || "Puebla"), Number(it.lat), Number(it.lon), isPoi ? "poi" : ((osmNum || houseNum) ? "exact" : "street"), isPoi ? 3 : (mDoor ? 3 : 1), isPoi ? 84 : (mDoor ? 78 : 24), false);
})).catch(() => {})
);
await Promise.allSettled(jobs);
const qWords = splitSpaces(normStr(fullRaw)).filter((w) => w.length >= 2 && GENERIC_ST_WORDS.indexOf(w) === -1), colNorm = normStr(colonia);
const scored = rawItems.map((it) => {
const nAll = normStr(it.name + " " + (it.street || "") + " " + (it.colonia || "") + " " + (it.cp || ""));
let sc = it.scoreBoost || 0, m = 0;
qWords.forEach((w) => { if (normStr(it.name).indexOf(w) !== -1) { sc += 34; m++; } else if (nAll.indexOf(w) !== -1) { sc += 18; m++; } });
if (qWords.length && m === qWords.length) sc += 38;
if (colNorm && normStr(it.colonia).indexOf(colNorm) !== -1) sc += 120;
if (cpFilter && it.cp === cpFilter) sc += 130;
if (it.fromGoogle) sc += 55;
sc -= Math.min(35, distKm(b.lat, b.lng, it.lat, it.lng) * 1.4);
return { it: it, sc: sc };
});
scored.sort((a, b2) => b2.sc - a.sc);
const topUnique = [];
for (let i = 0; i < scored.length; i++) {
const cand = scored[i].it, cKey = canonPlaceKey(cand.name), cCol = normStr(cleanColToken(cand.colonia));
const dup = topUnique.some((u) => {
const d = distKm(u.lat, u.lng, cand.lat, cand.lng);
if (d < 0.07 && canonPlaceKey(u.name) === cKey) return true;
if (canonPlaceKey(u.name) === cKey && cCol && normStr(cleanColToken(u.colonia)) === cCol && d < 0.4) return true;
return false;
});
if (!dup) topUnique.push(cand);
if (topUnique.length >= 8) break;
}
await Promise.allSettled(topUnique.map(async (it) => {
const gm = await nativeGoogleReverse(it.lat, it.lng);
if (gm && (gm.col || gm.cp)) {
const gCol = gm.col || it.colonia, gCp = gm.cp || it.cp;
const reb = buildHit(it.name, it.street || (it.kind === "poi" ? gm.st : ""), "", gCol, gCp, gm.city || "Puebla", it.lat, it.lng, b, it.kind, "");
it.colonia = reb.colonia; it.cp = reb.cp; it.street = reb.street; it.sub = reb.sub; it.fullLabel = reb.fullLabel; it.fromGoogle = true;
} else if (!it.colonia) {
const info = await fetchDualReverse(it.lat, it.lng), c2 = cleanBogusOsmCol(info.col);
if (c2 || info.cp) {
const reb = buildHit(it.name, it.street || "", "", c2, info.cp || it.cp, info.city || "Puebla", it.lat, it.lng, b, it.kind, "");
it.colonia = reb.colonia; it.cp = reb.cp; it.sub = reb.sub; it.fullLabel = reb.fullLabel;
}
}
}));
return topUnique;`;
js = must(js, `// __GM_PART2__`, gmapsPart2, "gmP2");
js = must(js, `placeholder="Calle y núm. + colonia o C.P. (ej. 143 D Pte 1932 Castillotla)…"`, `placeholder="" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"`, "noPred1");
js = must(js, `placeholder="Calle y número, esquina o lugar (ej. 143 D Pte 1932)…"`, `placeholder="" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false"`, "noPred2");
js = must(js, `placeholder="🏘️ Colonia o C.P. (ej. 72498)"`, `placeholder="Colonia o C.P." autocomplete="off" autocorrect="off" spellcheck="false"`, "cleanOrigCol");
js = must(js, `placeholder="Núm. / ref. (ej. #14)"`, `placeholder="Referencia" autocomplete="off" autocorrect="off" spellcheck="false"`, "cleanOrigRef");
js = must(js, `placeholder="🏘️ Colonia o C.P. (ej. Castillotla o 72498)"`, `placeholder="Colonia o C.P." autocomplete="off" autocorrect="off" spellcheck="false"`, "cleanDestCol");
js = must(js, `placeholder="🏠 Referencia (ej. portón blanco)"`, `placeholder="Referencia" autocomplete="off" autocorrect="off" spellcheck="false"`, "cleanDestRef");
js = must(js, `if (st.destQuery.trim().length < 2 && st.destCol.trim().length < 2)`, `if (st.destQuery.trim().length < 3 && st.destCol.trim().length < 3)`, "debLen1");
js = must(js, `immediate ? 10 : 280`, `immediate ? 10 : 380`, "debMs");
js = must(js, `<div style="font-size:11.5px;color:#059669;font-weight:700;margin-top:5px;">🔎 Verificando colonias y C.P. exactos en Puebla…</div>`, `<div style="font-size:11.5px;color:#1d4ed8;font-weight:700;margin-top:5px;">🗺️ Buscando en Google Maps…</div>`, "gmLoadTxt");
js = must(js, `<input id="admTwSrv" class="textInput" value="'+esc(smsCfg.twService||"")+'" placeholder="Twilio Verify Service SID (opcional)" />`, `<input id="admTwSrv" class="textInput" value="'+esc(smsCfg.twService||"")+'" placeholder="Twilio Verify Service SID (opcional)" /><input id="admGmKey" class="textInput maskedSecret" value="'+esc(smsCfg.gmapsKey||"")+'" placeholder="Google Maps API Key (opcional Web; APK ya usa Google Maps nativo)" />`, "admGmInp");
js = must(js, `twService:g("admTwSrv").trim()};`, `twService:g("admTwSrv").trim(),gmapsKey:g("admGmKey").trim()};try{localStorage.setItem("ruta_v36_gmaps_key",nc.gmapsKey||"");}catch(e){}`, "admGmSave");
write("/tmp/ruta-combined-check.js", js);
let html = read("site/index.html");
const mk = `if (window.RutaNative) document.documentElement.classList.add("native-apk");`, mp = html.indexOf(mk), ce = html.indexOf(NL, mp), ct = html.slice(mp + mk.length, ce), ot = ct.replace("/", "");
html = html.slice(0, ce) + NL + "  " + ot + NL + js + NL + ct + NL + html.slice(html.indexOf("</body>"));
write("site/index.html", html);
console.log("v36-l OK", html.length);
