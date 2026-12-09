import fs from "node:fs";
const NL = `
`, read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8");
let js = read("/tmp/ruta-combined-check.js");
const gmapsPart1 = `const gmRevMem = {};
const POI_CATS = ["shop", "amenity", "tourism", "leisure", "building", "office", "healthcare", "commercial", "retail", "mall", "supermarket", "restaurant", "hospital", "school", "university", "bank", "pharmacy", "fuel", "aeroway", "railway", "public_transport", "historic", "landuse"];
function cleanBogusOsmCol(c) {
const t = cleanColToken(c); if (!t) return "";
const w = splitSpaces(t);
if (w.length >= 3 && isDigitsOnly(w[w.length - 1]) && Number(w[w.length - 1]) <= 30 && ["seccion", "secc", "etapa", "fase"].indexOf(normStr(w[w.length - 2]).replace(/[.]/g, "")) === -1) return w.slice(0, -1).join(" ");
return t;
}
function loadGmapsKey() { try { return String((loadSmsGatewayCfg() || {}).gmapsKey || localStorage.getItem("ruta_v36_gmaps_key") || "").trim(); } catch (e) { return ""; } }
async function nativeGoogleReverse(lat, lng) {
const k = lat.toFixed(4) + "," + lng.toFixed(4);
if (gmRevMem[k]) return gmRevMem[k];
try {
if (window.RutaNative && window.RutaNative.googleReverseJson) {
const raw = String(window.RutaNative.googleReverseJson(Number(lat), Number(lng)) || "");
if (raw && raw.charAt(0) === "{") {
const j = JSON.parse(raw);
if (j && j.ok && (j.colonia || j.street || j.name)) {
const out = { st: String(j.street || j.name || "").trim(), col: cleanColToken(j.colonia || ""), cp: String(j.cp || "").trim(), city: cleanCity(j.city || "Puebla"), fromGoogle: true };
gmRevMem[k] = out; return out;
}
}
}
} catch (e) {}
const gk = loadGmapsKey();
if (gk) {
try {
const u = P + ["maps", "googleapis", "com"].join(".") + "/maps/api/geocode/json?latlng=" + lat + "," + lng + "&language=es&region=mx&key=" + encodeURIComponent(gk);
const r = await fetchQuick(u, 2800), j = await r.json(), top = j && j.results && j.results[0];
if (top && Array.isArray(top.address_components)) {
let route = "", num = "", col = "", cp = "", city = "Puebla";
top.address_components.forEach((ac) => {
const tp = ac.types || [];
if (tp.indexOf("route") !== -1 && !route) route = ac.long_name;
if (tp.indexOf("street_number") !== -1 && !num) num = ac.long_name;
if ((tp.indexOf("sublocality_level_1") !== -1 || tp.indexOf("sublocality") !== -1 || tp.indexOf("neighborhood") !== -1) && !col) col = ac.long_name;
if (tp.indexOf("postal_code") !== -1 && !cp) cp = ac.long_name;
if (tp.indexOf("locality") !== -1) city = cleanCity(ac.long_name);
});
const out = { st: [route, num ? "#" + num : ""].filter(Boolean).join(" ") || String(top.formatted_address || "").split(",")[0], col: cleanColToken(col), cp: cp, city: city, fromGoogle: true };
gmRevMem[k] = out; return out;
}
} catch (e) {}
}
return null;
}
async function revGeo(lat, lng) {
const gm = await nativeGoogleReverse(lat, lng);
if (gm && (gm.st || gm.col)) return [gm.st, gm.col ? formatColoniaLabel(gm.col) : gm.city, gm.cp ? "C.P. " + gm.cp : ""].filter(Boolean).join(", ");
const info = await fetchDualReverse(lat, lng);
const cleanCol = cleanBogusOsmCol(info.col);
return [info.st, cleanCol ? formatColoniaLabel(cleanCol) : info.city, info.cp ? "C.P. " + info.cp : ""].filter(Boolean).join(", ") || (lat.toFixed(5) + ", " + lng.toFixed(5));
}
function tryParseDirectCoords(raw) {
const s = String(raw || "").trim(), atIdx = s.indexOf("@"), sub = atIdx !== -1 ? s.slice(atIdx + 1) : s, parts = sub.split(",");
if (parts.length >= 2) {
const la = parseFloat(parts[0]), ln = parseFloat(parts[1]);
if (validCoords(la, ln) && Math.abs(la - 19.04) < 2.5 && Math.abs(ln + 98.20) < 2.5) return { lat: la, lng: ln };
}
return null;
}
async function searchAddresses(q, bias, coloniaFilter, explicitNum) {
const b = (bias && Number.isFinite(bias.lat)) ? bias : { lat: 19.0414, lng: -98.2063 };
const fullRaw = [String(q || "").trim(), String(coloniaFilter || "").trim()].filter(Boolean).join(", ");
if (fullRaw.length < 2) return [];
const directPt = tryParseDirectCoords(fullRaw);
if (directPt) {
const lbl = await revGeo(directPt.lat, directPt.lng), gm = await nativeGoogleReverse(directPt.lat, directPt.lng);
return [buildHit(gm ? gm.st : lbl.split(",")[0], "", explicitNum || "", gm ? gm.col : "", gm ? gm.cp : "", "Puebla", directPt.lat, directPt.lng, b, "exact", "Ubicación Google Maps")];
}
const parsed = parseMexicanAddressInput(q, coloniaFilter || "", explicitNum || "");
const streetBase = parsed.streetBase, pueNumStreet = parsed.pueNumStreet, colonia = parsed.colonia, cpFilter = parsed.cp || "", houseNum = parsed.houseNum;
const numFirst = splitSpaces(houseNum)[0] || "", inPueblaArea = distKm(b.lat, b.lng, 19.0414, -98.2063) < 55, cityHint = inPueblaArea ? "Puebla" : "";
const rawItems = [];
const pushCand = (title, stSub, hNum, col, cp, city, lat, lng, kind, prec, boost, fromGm) => {
if (!validCoords(lat, lng) || (inPueblaArea && distKm(19.0414, -98.2063, lat, lng) > 60)) return;
const cClean = fromGm ? cleanColToken(col) : cleanBogusOsmCol(col);
const hit = buildHit(title, stSub, hNum, cClean, cp, city || "Puebla", lat, lng, b, kind, "");
rawItems.push(Object.assign({}, hit, { precision: prec, scoreBoost: boost, fromGoogle: Boolean(fromGm) }));
};
try {
if (window.RutaNative && window.RutaNative.googleSearchJson) {
const gArr = JSON.parse(String(window.RutaNative.googleSearchJson(fullRaw, Number(b.lat), Number(b.lng)) || "[]"));
if (Array.isArray(gArr)) gArr.forEach((g, idx) => {
if (!g || !validCoords(Number(g.lat), Number(g.lng))) return;
const isP = Boolean(g.isPoi), gTitle = isP ? g.name : (parsed.pueDigits && pueNumStreet ? (g.houseNum ? pueNumStreet + " #" + g.houseNum : pueNumStreet) : (g.street || g.name));
const useNum = (!isP && !g.houseNum && houseNum) ? houseNum : "";
pushCand(gTitle, isP ? g.street : "", useNum, g.colonia || "", g.cp || "", g.city || "Puebla", Number(g.lat), Number(g.lng), isP ? "poi" : ((g.houseNum || useNum) ? "exact" : "street"), isP ? 3 : (g.houseNum ? 3 : 2), 195 - idx * 4, true);
});
}
} catch (e) {}
const gk = loadGmapsKey(), jobs = [];
if (gk) {
jobs.push(fetchQuick(P + ["places", "googleapis", "com"].join(".") + "/v1/places:searchText", 3000, { method: "POST", headers: { "Content-Type": "application/json", "X-Goog-Api-Key": gk, "X-Goog-FieldMask": "places.displayName,places.formattedAddress,places.location,places.addressComponents,places.types" }, body: JSON.stringify({ textQuery: fullRaw + (inPueblaArea ? ", Puebla" : ""), languageCode: "es", regionCode: "MX", locationBias: { circle: { center: { latitude: b.lat, longitude: b.lng }, radius: 24000 } } }) }).then((r) => r.json()).then((pj) => (((pj && pj.places) || [])).forEach((pl, idx) => {
const loc = pl && pl.location; if (!loc) return;
let route = "", num = "", col = "", cp = "", city = "Puebla";
(pl.addressComponents || []).forEach((ac) => { const tp = ac.types || []; if (tp.indexOf("route") !== -1 && !route) route = ac.longText || ac.shortText || ""; if (tp.indexOf("street_number") !== -1 && !num) num = ac.longText || ""; if ((tp.indexOf("sublocality_level_1") !== -1 || tp.indexOf("sublocality") !== -1 || tp.indexOf("neighborhood") !== -1) && !col) col = ac.longText || ""; if (tp.indexOf("postal_code") !== -1 && !cp) cp = ac.longText || ""; if (tp.indexOf("locality") !== -1) city = cleanCity(ac.longText || "Puebla"); });
const dName = String((pl.displayName && pl.displayName.text) || "").trim(), stLine = [route, num ? "#" + num : ""].filter(Boolean).join(" "), isP = Boolean(dName && normStr(dName) !== normStr(route) && normStr(dName) !== normStr(stLine));
pushCand(dName || stLine, isP ? stLine : "", (!isP && !num) ? houseNum : "", col, cp, city, Number(loc.latitude), Number(loc.longitude), isP ? "poi" : "exact", 3, 215 - idx * 4, true);
})).catch(() => {}));
}
// __GM_PART2__
}`;
const oldRevPos = js.indexOf("async function revGeo(lat, lng) {");
const roundPos = js.indexOf("  function roundUpToTen(amount) {");
if (oldRevPos === -1 || roundPos === -1) throw new Error("Miss:gmSwap");
js = js.slice(0, oldRevPos) + gmapsPart1 + NL + js.slice(roundPos);
write("/tmp/ruta-combined-check.js", js);
console.log("v36-k OK", js.length);
