import fs from "node:fs";
const NL = `
`, read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8");
let js = read("/tmp/ruta-combined-check.js");
const newSearchBlk = `const colAnchorMem = {};
async function fetchDualReverse(lat, lng) {
let arcSt = "", arcNbr = "", arcDist = "", arcCp = "", arcCity = "", osmRoad = "", osmNum = "", osmCols = [], osmCp = "", osmCity = "";
await Promise.allSettled([
fetchQuick(P + AG + "/arcgis/rest/services/World/GeocodeServer/reverseGeocode?location=" + lng + "," + lat + "&langCode=ES&outSR=4326&forStorage=false&f=json", 2500).then((r) => r.json()).then((j) => {
const a = (j && j.address) || {}; arcSt = String(a.Address || a.PlaceName || "").trim(); arcNbr = String(a.Neighborhood || "").trim(); arcDist = String(a.District || "").trim(); arcCp = String(a.Postal || "").trim(); arcCity = cleanCity(a.City || a.Subregion || "");
}),
fetchQuick(P + NM + "/reverse?format=jsonv2&lat=" + lat + "&lon=" + lng + "&zoom=18&addressdetails=1&accept-language=es", 2600).then((r) => r.json()).then((j2) => {
const ad = (j2 && j2.address) || {}; osmRoad = String(ad.road || ad.pedestrian || ad.residential || (j2 && j2.name) || "").trim(); osmNum = String(ad.house_number || "").trim();
osmCols = [ad.neighbourhood, ad.residential, ad.suburb, ad.quarter, ad.city_district]; osmCp = String(ad.postcode || "").trim(); osmCity = cleanCity(ad.city || ad.town || ad.municipality || "");
})
]);
const col = pickBestColonia([osmCols[0], osmCols[1], arcNbr, osmCols[2], osmCols[3], arcDist, osmCols[4]]);
const altCols = collectAltCols(osmCols.concat([arcNbr, arcDist]));
const cp = osmCp || arcCp, city = osmCity || arcCity || "Puebla";
let st = osmRoad ? (osmNum ? osmRoad + " #" + osmNum : osmRoad) : arcSt;
if (osmRoad && !osmNum && arcSt && /[0-9]/.test(arcSt) && normStr(arcSt).indexOf(normStr(osmRoad).slice(0, 5)) !== -1) st = arcSt;
return { st: st || arcSt, col: col, altCols: altCols, cp: cp, city: city };
}
async function revGeo(lat, lng) {
const info = await fetchDualReverse(lat, lng);
const colPart = info.col ? formatColoniaLabel(info.col) : info.city;
const cpPart = info.cp ? "C.P. " + info.cp : "";
const out = [info.st, colPart, cpPart].filter(Boolean).join(", ");
return out || (lat.toFixed(5) + ", " + lng.toFixed(5));
}
async function resolveColoniaAnchors(colTxt, cpTxt, bias) {
const key = normStr(colTxt) + "|" + String(cpTxt || "");
if (!colTxt && !cpTxt) return [];
if (colAnchorMem[key]) return colAnchorMem[key];
const anchors = [], pushAnc = (lat, lng, cName, pCode) => {
if (!validCoords(lat, lng) || distKm(19.0414, -98.2063, lat, lng) > 55) return;
if (!anchors.some((a) => distKm(a.lat, a.lng, lat, lng) < 0.35)) anchors.push({ lat: lat, lng: lng, col: cName || colTxt, cp: pCode || cpTxt });
};
const jobs = [];
if (cpTxt) {
jobs.push(fetchQuick(P + NM + "/search?format=jsonv2&addressdetails=1&countrycodes=mx&postalcode=" + encodeURIComponent(cpTxt) + "&limit=5", 2500).then((r) => r.json()).then((arr) => Array.isArray(arr) && arr.forEach((it) => { const ad = it.address || {}; pushAnc(Number(it.lat), Number(it.lon), pickBestColonia([ad.neighbourhood, ad.suburb, ad.quarter]), cpTxt); })).catch(() => {}));
}
if (colTxt) {
const qC = formatColoniaLabel(colTxt) + (cpTxt ? " " + cpTxt : "") + ", Puebla";
jobs.push(fetchQuick(P + NM + "/search?format=jsonv2&addressdetails=1&countrycodes=mx&accept-language=es&viewbox=-98.38,19.20,-98.00,18.90&bounded=1&limit=6&q=" + encodeURIComponent(colTxt + ", Puebla"), 2600).then((r) => r.json()).then((arr) => Array.isArray(arr) && arr.forEach((it) => { const ad = it.address || {}; pushAnc(Number(it.lat), Number(it.lon), pickBestColonia([ad.neighbourhood, ad.suburb, it.name]), ad.postcode || cpTxt); })).catch(() => {}));
jobs.push(fetchQuick(P + AG + "/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?SingleLine=" + encodeURIComponent(qC) + "&location=" + bias.lng + "," + bias.lat + "&searchExtent=-98.38,18.90,-98.00,19.20&countryCode=MEX&langCode=ES&outSR=4326&outFields=Nbrhd,District,Postal,Addr_type&maxLocations=5&f=json", 2500).then((r) => r.json()).then((j) => ((j && j.candidates) || []).forEach((c) => { if (c && c.location) pushAnc(Number(c.location.y), Number(c.location.x), pickBestColonia([c.attributes && c.attributes.Nbrhd, c.attributes && c.attributes.District]), (c.attributes && c.attributes.Postal) || cpTxt); })).catch(() => {}));
}
await Promise.allSettled(jobs);
if (anchors.length) colAnchorMem[key] = anchors.slice(0, 4);
return anchors.slice(0, 4);
}
function colMatchesTarget(candCols, targetNorm) {
if (!targetNorm) return false;
const tWords = splitSpaces(targetNorm).filter((w) => w.length >= 3 && ["san", "santa", "los", "las", "del"].indexOf(w) === -1);
for (let i = 0; i < candCols.length; i++) {
const cn = normStr(cleanColToken(candCols[i]));
if (!cn) continue;
if (cn.indexOf(targetNorm) !== -1 || targetNorm.indexOf(cn) !== -1) return true;
if (tWords.length > 0 && tWords.every((w) => cn.indexOf(w) !== -1)) return true;
}
return false;
}
async function searchAddresses(q, bias, coloniaFilter, explicitNum) {
const b = (bias && Number.isFinite(bias.lat)) ? bias : { lat: 19.0414, lng: -98.2063 };
const parsed = parseMexicanAddressInput(q, coloniaFilter || "", explicitNum || "");
const streetBase = parsed.streetBase, pueNumStreet = parsed.pueNumStreet, pueCompact = parsed.pueCompactStreet, pueHyphen = parsed.pueHyphenStreet;
const colonia = parsed.colonia, cpFilter = parsed.cp || "", houseNum = parsed.houseNum;
if (streetBase.length < 2 && colonia.length < 2 && !cpFilter) return [];
const inPueblaArea = distKm(b.lat, b.lng, 19.0414, -98.2063) < 55, cityHint = inPueblaArea ? "Puebla" : "";
const anchors = (colonia || cpFilter) ? await resolveColoniaAnchors(colonia, cpFilter, b) : [];
const refPt = anchors[0] || b;
const dLon = anchors.length ? 0.046 : 0.28, dLat = anchors.length ? 0.042 : 0.24;
const west = (refPt.lng - dLon).toFixed(4), south = (refPt.lat - dLat).toFixed(4), east = (refPt.lng + dLon).toFixed(4), north = (refPt.lat + dLat).toFixed(4);
const extent = west + "," + south + "," + east + "," + north, viewbox = west + "," + north + "," + east + "," + south;
const arcFields = "Addr_type,Match_addr,ShortLabel,LongLabel,StAddr,AddNum,StName,Nbrhd,District,City,Subregion,Postal,PlaceName,Type";
const arcSingleUrl = (txt, withBounds, magicKey) => P + AG + "/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?SingleLine=" + encodeURIComponent(txt) + "&location=" + refPt.lng + "," + refPt.lat + (withBounds ? "&searchExtent=" + extent : "") + (magicKey ? "&magicKey=" + encodeURIComponent(magicKey) : "") + "&interpolatePointAddress=true&locationType=street&countryCode=MEX&langCode=ES&outSR=4326&forStorage=false&outFields=" + arcFields + "&maxLocations=14&f=json";
const arcStructUrl = (addrLine, colTxt, cpTxt) => P + AG + "/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?address=" + encodeURIComponent(addrLine) + (colTxt ? "&neighborhood=" + encodeURIComponent(colTxt) : "") + (cpTxt ? "&postal=" + encodeURIComponent(cpTxt) : "") + (inPueblaArea ? "&city=Puebla&region=Puebla" : "") + "&location=" + refPt.lng + "," + refPt.lat + "&searchExtent=" + extent + "&interpolatePointAddress=true&locationType=street&countryCode=MEX&langCode=ES&outSR=4326&forStorage=false&outFields=" + arcFields + "&maxLocations=10&f=json";
if (parsed.isIntersection) {
const interItems = [], qI1 = parsed.interCompact1 + " & " + parsed.interCompact2 + (colonia ? ", " + colonia : "") + (cityHint ? ", " + cityHint : ""), qI2 = parsed.interStreet1 + " & " + parsed.interStreet2 + (cityHint ? ", " + cityHint : "");
await Promise.allSettled((qI1 === qI2 ? [arcSingleUrl(qI1, true)] : [arcSingleUrl(qI1, true), arcSingleUrl(qI2, true)]).map((u) => fetchQuick(u, 2800).then((r) => r.json()).then((j) => (((j && j.candidates) || [])).slice(0, 5).forEach((c) => {
if (!c || !c.location) return; const lat = Number(c.location.y), lng = Number(c.location.x); if (!validCoords(lat, lng)) return;
const at = c.attributes || {}, col = pickBestColonia([at.Nbrhd, at.District]), cp = String(at.Postal || "").trim(), city = cleanCity(at.City || at.Subregion || "Puebla");
interItems.push(buildHit(parsed.pueNumStreet, "", "", col, cp, city, lat, lng, b, "exact", "Esquina exacta"));
})).catch(() => {})));
if (interItems.length > 0) {
await Promise.allSettled(interItems.slice(0, 4).map(async (it) => { if (!it.colonia) { const info = await fetchDualReverse(it.lat, it.lng); if (info.col) Object.assign(it, buildHit(parsed.pueNumStreet, "", "", info.col, info.cp || it.cp, info.city, it.lat, it.lng, b, "exact", "Esquina exacta")); } }));
return interItems.slice(0, 6);
}
}`;
const revStart = js.indexOf("async function fetchArcColonia(");
const interEndMarker = `return interItems.slice(0, 3); }`;
const interPos = js.indexOf(interEndMarker, revStart);
if (revStart === -1 || interPos === -1) throw new Error("Miss:revInter");
const afterInterBrace = js.indexOf("}", interPos + interEndMarker.length) + 1;
js = js.slice(0, revStart) + newSearchBlk + js.slice(afterInterBrace);
write("/tmp/ruta-combined-check.js", js);
console.log("v36-g OK", js.length);
