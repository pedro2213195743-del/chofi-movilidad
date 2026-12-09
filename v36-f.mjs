import fs from "node:fs";
const NL = `
`, read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8");
let js = read("/tmp/ruta-combined-check.js");
const bStart = js.indexOf(`function renderBatteryBannerHtml(`), bEnd = js.indexOf(`function renderOtpBoxHtml(`);
if (bStart === -1 || bEnd === -1) throw new Error("Miss:noBat");
js = js.slice(0, bStart) + `function renderBatteryBannerHtml(){return "";}` + NL + js.slice(bEnd);
const newAddrEngine = `const MUNICIPAL_ONLY = ["heroica puebla de zaragoza", "puebla", "puebla de zaragoza", "estado de puebla", "mexico", "puebla pue"];
const MACRO_JUNTAS = ["san baltazar campeche", "san felipe hueyotlipan", "ignacio romero vargas", "san jeronimo caleras", "san pablo xochimehuacan", "san francisco totimehuacan", "santa maria xonacatepec", "la resurreccion", "san miguel canoa", "san sebastian de aparicio", "ignacio zaragoza", "santo tomas chautla", "san pedro zacachimalpa", "san andres azumiatla", "santa maria tecola", "san baltazar tetela", "san bernardino tlaxcalancingo", "san francisco acatepec", "santiago momoxpan", "san andres cholula", "san pedro cholula", "cuautlancingo", "amozoc"];
const COL_MARKERS = ["col", "col.", "colonia", "fracc", "fracc.", "fraccionamiento", "barrio", "unidad", "uh", "u.h.", "residencial", "res.", "ampliacion", "ampl."];
const UNIT_WORDS = ["int", "int.", "interior", "loc", "loc.", "local", "depto", "dep", "edif", "edificio", "piso", "lote", "lt", "mz", "manzana", "casa", "letra"];
const WEAK_ST_WORDS = ["san", "santa", "rio", "paseo", "circuito", "camino", "antiguo", "real", "gral", "general", "doctor", "dr", "ing", "lic", "prof", "profr", "privada", "cerrada", "retorno", "andador"];
function isPueblaCp(t) { return Boolean(t && t.length === 5 && isDigitsOnly(t) && t >= "72000" && t <= "75999"); }
function isOrdPrefix(t) { const n = normStr(t).replace(/[.]/g, ""); return Boolean(n.length >= 2 && n.length <= 4 && n.charCodeAt(0) >= 49 && n.charCodeAt(0) <= 57 && ["a", "ra", "da", "ta", "na"].indexOf(n.slice(1)) !== -1); }
function keepBarrioStrip(x) { const w = splitSpaces(x); if (w.length >= 2 && ["barrio", "fracc", "fraccionamiento", "residencial", "unidad", "uh"].indexOf(normStr(w[0]).replace(/[.]/g, "")) !== -1) return w.join(" "); return stripColPrefix(x); }
function cleanColToken(raw) { let t = keepBarrioStrip(String(raw || "").trim()); const parts = t.split(",").map((x) => x.trim()).filter(Boolean); while (parts.length > 1 && MUNICIPAL_ONLY.indexOf(normStr(parts[parts.length - 1]).replace(/[.]/g, "")) !== -1) parts.pop(); return keepBarrioStrip(parts.join(" ")); }
function isMunicipalOnly(c) { const n = normStr(cleanColToken(c)).replace(/[.]/g, ""); return !n || MUNICIPAL_ONLY.indexOf(n) !== -1; }
function isMacroJunta(c) { const n = normStr(cleanColToken(c)).replace(/[.]/g, ""); return MACRO_JUNTAS.indexOf(n) !== -1; }
function pickBestColonia(list) { const cleaned = (list || []).map(cleanColToken).filter((x) => x && !isMunicipalOnly(x)); for (let i = 0; i < cleaned.length; i++) { if (!isMacroJunta(cleaned[i])) return cleaned[i]; } return cleaned[0] || ""; }
function collectAltCols(list) { const out = []; (list || []).map(cleanColToken).forEach((x) => { if (x && !isMunicipalOnly(x) && !out.some((u) => normStr(u) === normStr(x))) out.push(x); }); return out; }
function sanitizeColonia(p, f, q, r) { return pickBestColonia([p, f, q, r]); }
function isBroadDistrict(c) { return isMunicipalOnly(c); }
function parsePueblaNumberedTokens(rawTxt) {
const toks = splitSpaces(String(rawTxt || "").replace(/[,.;]/g, " "));
let i = 0, ord = "", vial = "Calle", explicitVial = false;
if (toks.length >= 2 && isOrdPrefix(toks[0]) && VIAL_WORDS.indexOf(normStr(toks[1])) !== -1) { ord = toks[0].toLowerCase() + " "; i = 1; }
if (i < toks.length && VIAL_WORDS.indexOf(normStr(toks[i])) !== -1) {
const v0 = normStr(toks[i]);
const baseV = v0 === "prolongacion" || v0 === "prol" ? "Prolongación" : (v0 === "av" || v0 === "avenida" ? "Avenida" : (v0 === "blvd" || v0 === "boulevard" ? "Boulevard" : (toks[i].charAt(0).toUpperCase() + toks[i].slice(1).toLowerCase())));
vial = ord + baseV; explicitVial = true; i++;
} else if (ord) return null;
if (i >= toks.length) return null;
const ns = splitNumAndSub(toks[i]); if (!ns) return null; i++;
let sub = ns.sub;
if (!sub && i < toks.length) {
const nxt = toks[i].replace(/[-"']/g, ""), nxtNorm = normStr(nxt);
if (!DIR_MAP[nxtNorm] && ((nxt.length <= 2 && isLettersOnly(nxt)) || nxtNorm === "bis")) { sub = nxt.toUpperCase(); i++; }
}
let dirKey = "";
if (i < toks.length) { const dNorm = normStr(toks[i]).replace(/[.]/g, ""); if (DIR_MAP[dNorm]) { dirKey = DIR_MAP[dNorm]; i++; } }
if (i !== toks.length) return null;
return { vial: explicitVial ? vial : "Calle", explicitVial: explicitVial, digits: ns.digits, sub: sub, dir: dirKey };
}
function parseMexicanAddressInput(rawStreet, rawColonia, rawNum) {
let s = String(rawStreet || "").trim(), col = String(rawColonia || "").trim(), explicitNum = String(rawNum || "").trim(), cp = "";
const colToks = [];
splitSpaces(col.replace(/[,;]/g, " ")).forEach((w) => { const clean = w.replace(/[.]/g, ""); if (normStr(clean) === "cp") return; if (!cp && isPueblaCp(clean)) cp = clean; else colToks.push(w); });
col = cleanColToken(colToks.join(" "));
if (s.indexOf(",") !== -1) { const parts = s.split(",").map((p) => p.trim()).filter(Boolean); if (parts.length >= 2) { s = parts[0]; const tail = cleanColToken(parts.slice(1).join(", ")); if (!col && tail) col = tail; } }
const interPair = trySplitIntersection(s);
if (interPair) {
const a1 = parseMexicanAddressInput(interPair[0], "", ""), a2 = parseMexicanAddressInput(interPair[1], col, "");
const st1 = a1.pueNumStreet || a1.streetBase, st2 = a2.pueNumStreet || a2.streetBase, cp1 = a1.pueCompactStreet || st1, cp2 = a2.pueCompactStreet || st2;
return { isIntersection: true, interStreet1: st1, interCompact1: cp1, interStreet2: st2, interCompact2: cp2, streetBase: st1 + " esq. " + st2, pueNumStreet: st1 + " esq. " + st2, pueCompactStreet: cp1 + " & " + cp2, pueHyphenStreet: "", subLetter: a1.subLetter || "", pueDigits: a1.pueDigits || "", pueDir: a1.pueDir || "", crossStreet: st2, blockSpan: null, colonia: a2.colonia || col, cp: a2.cp || cp, houseNum: "" };
}
let words = splitSpaces(s);
const filteredW = [];
for (let i = 0; i < words.length; i++) { const wn = normStr(words[i]).replace(/[.]/g, ""); if (wn === "cp" && i + 1 < words.length && isPueblaCp(words[i + 1])) { if (!cp) cp = words[i + 1]; i++; continue; } if (i >= 1 && !cp && isPueblaCp(words[i]) && words[i - 1] !== "#" && ["no", "no.", "num", "num."].indexOf(normStr(words[i - 1])) === -1) { cp = words[i]; continue; } filteredW.push(words[i]); }
words = filteredW;
if (!col && words.length >= 3) {
const colIdx = words.findIndex((w, idx) => idx >= 1 && COL_MARKERS.indexOf(normStr(w)) !== -1);
if (colIdx > 0 && colIdx < words.length - 1) { col = cleanColToken(words.slice(colIdx + 1).join(" ")); words = words.slice(0, colIdx); }
}
if (words.length >= 2 && COL_MARKERS.indexOf(normStr(words[0])) !== -1) words = words.slice(1);
const kept = [];
for (let i = 0; i < words.length; i++) { const w = words[i], wl = normStr(w); if (w.indexOf("#") === 0 && w.length > 1 && isHouseNumToken(w.slice(1))) { if (!explicitNum) explicitNum = w.slice(1); continue; } if ((w === "#" || ["no", "no.", "num", "num."].indexOf(wl) !== -1) && i + 1 < words.length && isHouseNumToken(words[i + 1])) { if (!explicitNum) explicitNum = words[i + 1]; i++; continue; } if ((wl === "c" || wl === "c.") && i > 0 && isDigitsOnly(words[i - 1]) && words[i - 1].length <= 3) { kept.push("C"); continue; } kept.push(ABBR_MAP[wl] || w); }
let detectedNum = explicitNum.indexOf("#") === 0 ? explicitNum.slice(1).trim() : explicitNum, pueSplitDone = false;
for (let L = Math.min(kept.length, 5); L >= 2; L--) {
const candPm = parsePueblaNumberedTokens(kept.slice(0, L).join(" "));
if (candPm && candPm.dir) {
if (L < kept.length) {
let rest = kept.slice(L);
if (rest.length && isHouseNumToken(rest[0]) && rest[0].charCodeAt(0) >= 48 && rest[0].charCodeAt(0) <= 57) {
if (!detectedNum) detectedNum = rest[0];
rest = rest.slice(1);
if (rest.length >= 2 && UNIT_WORDS.indexOf(normStr(rest[0])) !== -1) rest = rest.slice(2);
}
if (rest.length && !col) col = cleanColToken(rest.join(" "));
kept.length = L;
}
pueSplitDone = true; break;
}
}
if (!pueSplitDone && kept.length >= 3) {
for (let k = 1; k <= kept.length - 2; k++) {
const tk = kept[k], c0 = tk.charCodeAt(0);
if (c0 < 48 || c0 > 57 || !isHouseNumToken(tk)) continue;
const nxtN = normStr(kept[k + 1]);
if (nxtN === "de" || nxtN === "del" || DIR_MAP[nxtN]) continue;
const headSig = kept.slice(0, k).filter((x) => VIAL_WORDS.indexOf(normStr(x)) === -1 && !isOrdPrefix(x));
if (!headSig.length) continue;
let rest = kept.slice(k + 1);
if (UNIT_WORDS.indexOf(nxtN) !== -1) rest = rest.slice(2);
if (rest.length) { if (!detectedNum) detectedNum = tk; if (!col) col = cleanColToken(rest.join(" ")); kept.length = k; break; }
}
}
if (!detectedNum && kept.length >= 2 && isHouseNumToken(kept[kept.length - 1])) {
const prefixNorm = normStr(kept.slice(0, -1).join(" "));
if (["calle", "avenida", "privada", "cerrada", "andador", "retorno", "boulevard", "prolongacion", "diagonal", "seccion", "ruta", "manzana", "lote"].indexOf(prefixNorm) === -1) { detectedNum = kept[kept.length - 1]; kept.pop(); }
} else if (detectedNum && kept.length >= 2) {
const firstNumTok = (splitSpaces(detectedNum)[0] || "").replace(/^#/, "");
if (firstNumTok && kept[kept.length - 1].replace(/^#/, "").toLowerCase() === firstNumTok.toLowerCase()) kept.pop();
}
const streetBaseRaw = kept.join(" "), pm = parsePueblaNumberedTokens(streetBaseRaw);
if (pm && pm.dir) {
const dirProper = DIR_CAP[pm.dir] || pm.dir, spaced = pm.vial + " " + pm.digits + (pm.sub ? " " + pm.sub : "") + " " + dirProper;
const compact = pm.vial + " " + pm.digits + (pm.sub ? pm.sub : "") + " " + dirProper, hyphen = pm.sub ? (pm.vial + " " + pm.digits + "-" + pm.sub + " " + dirProper) : spaced;
const isPriv = normStr(pm.vial).indexOf("privada") !== -1 || normStr(pm.vial).indexOf("cerrada") !== -1 || normStr(pm.vial).indexOf("retorno") !== -1;
const blockSpan = isPriv ? null : computePueblaBlockSpan(parseInt(pm.digits, 10), pm.dir, detectedNum);
return { isIntersection: false, streetBase: spaced, pueNumStreet: spaced, pueCompactStreet: compact, pueHyphenStreet: hyphen, isPrivada: isPriv, subLetter: pm.sub, pueDigits: pm.digits, pueDir: pm.dir, crossStreet: blockSpan ? blockSpan.cross1 : "", blockSpan: blockSpan, colonia: col, cp: cp, houseNum: detectedNum };
}
return { isIntersection: false, streetBase: streetBaseRaw, pueNumStreet: streetBaseRaw, pueCompactStreet: streetBaseRaw, pueHyphenStreet: streetBaseRaw, isPrivada: false, subLetter: "", pueDigits: "", pueDir: "", crossStreet: "", blockSpan: null, colonia: col, cp: cp, houseNum: detectedNum };
}
function streetMatchesQuery(candRoadTxt, parsed) { const cleanCand = normStr(candRoadTxt); if (!cleanCand) return false; const candToks = splitSpaces(cleanCand.replace(/[,.;#-]/g, " ")); if (parsed.pueDigits) { const info = inspectCandidatePueStreet(candRoadTxt, parsed.pueDigits); if (!info) return false; if (parsed.pueDir && info.dir && info.dir !== parsed.pueDir) return false; return parsed.subLetter ? (info.sub === parsed.subLetter) : (info.sub === ""); } const baseToks = splitSpaces(normStr(parsed.streetBase).replace(/[,.;#-]/g, " ")), numWords = baseToks.filter((w) => isDigitsOnly(w)); for (let i = 0; i < numWords.length; i++) { if (candToks.indexOf(numWords[i]) === -1) return false; } const sigWords = baseToks.filter((w) => !isDigitsOnly(w) && w.length >= 3 && GENERIC_ST_WORDS.indexOf(w) === -1 && !isOrdPrefix(w)); if (!sigWords.length) return true; const strong = sigWords.filter((w) => WEAK_ST_WORDS.indexOf(w) === -1), req = strong.length ? strong : sigWords; let hits = 0; req.forEach((w) => { if (cleanCand.indexOf(w) !== -1) hits++; }); return req.length <= 2 ? (hits === req.length) : (hits >= req.length - 1); }`;
const oldBroad = js.indexOf("const BROAD_DISTRICTS = [");
const keepHelpersStart = js.indexOf("const ABBR_MAP = {", oldBroad);
const stripFnEnd = js.indexOf("function isBroadDistrict(", keepHelpersStart);
const fmtFnStart = js.indexOf("function formatColoniaLabel(", stripFnEnd);
const oldPueTokStart = js.indexOf("function parsePueblaNumberedTokens(", fmtFnStart);
const trySplitStart = js.indexOf("function trySplitIntersection(", oldPueTokStart);
const oldParseStart = js.indexOf("function parseMexicanAddressInput(", trySplitStart);
const inspectStart = js.indexOf("function inspectCandidatePueStreet(", oldParseStart);
const oldMatchStart = js.indexOf("function streetMatchesQuery(", inspectStart);
const titleNumStart = js.indexOf("function titleContainsNum(", oldMatchStart);
if (oldBroad === -1 || titleNumStart === -1) throw new Error("Miss:fBounds");
js = js.slice(0, oldBroad) + js.slice(keepHelpersStart, stripFnEnd) + js.slice(fmtFnStart, oldPueTokStart) + js.slice(trySplitStart, oldParseStart) + js.slice(inspectStart, oldMatchStart) + newAddrEngine + NL + js.slice(titleNumStart);
write("/tmp/ruta-combined-check.js", js);
console.log("v36-f OK", js.length);
