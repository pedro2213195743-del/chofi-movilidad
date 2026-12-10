import fs from "node:fs";
const NL = `
`, read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8");
const must = (s, a, b, l) => { if (s.indexOf(a) === -1) throw new Error("Miss:" + l); return s.split(a).join(b); };
const span = (s, a, b, to, l) => { const i = s.indexOf(a); if (i === -1 || s.lastIndexOf(a) !== i) throw new Error("Amb:" + l); const j = s.indexOf(b, i + a.length); if (j === -1) throw new Error("End:" + l); return s.slice(0, i) + to + s.slice(j + b.length); };
let g = read("gen-android-v36.mjs");
g = must(must(g, "versionCode = 35", "versionCode = 36", "vc36"), 'versionName = "36.11.0"', 'versionName = "36.12.0"', "vn36");
write("gen-android-v36.mjs", g);
let js = read("/tmp/ruta-combined-check.js");
js = must(js, "pA < s[4] - 0.012 || pA > s[5] + 0.012 || pO < s[6] - 0.015 || pO > s[7] + 0.015", "pA < s[4] - 0.032 || pA > s[5] + 0.032 || pO < s[6] - 0.038 || pO > s[7] + 0.038", "bbWide");
const casFnsV2 = `const OS2 = ["routing", "openstreetmap", "de"].join(".") + "/routed-car";
[[0,18.9585,-98.3165],[1,18.855,-98.525],[2,19.0915,-98.214],[3,19.2818,-98.4526],[4,19.2952,-98.8778],[5,19.0558,-98.0193],[6,18.8647,-97.3753],[8,18.8075,-96.7025],[10,19.3285,-97.7665],[12,19.6265,-97.078],[15,19.1935,-98.2302],[16,18.5135,-97.4545],[22,19.2483,-99.1469],[26,16.925,-99.811],[27,19.731,-99.2105],[28,20.3198,-99.9478],[34,19.235,-98.882],[46,26.068,-100.032],[47,25.655,-100.715]].forEach((x)=>{if(MX_CASETAS[x[0]]){MX_CASETAS[x[0]].a=x[1];MX_CASETAS[x[0]].o=x[2];}});
[[18.9953,-98.2713,57,"Caseta Atlixco",1],[19.685,-98.112,86,"Caseta Tlaxco",0],[20.148,-98.082,98,"Caseta Tejocotal",0],[19.385,-99.191,78,"Segundo Piso CDMX",1],[19.596,-99.048,75,"Circuito Ext. Mexiquense",1],[21.652,-102.228,155,"Caseta Encarnación",0]].forEach((x)=>MX_CASETAS.push({a:x[0],o:x[1],m:x[2],n:x[3],e:x[4]}));
function hasDRef(rf) {
const s = String(rf || "").toUpperCase(); let cur = "", pr = "";
for (let i = 0; i <= s.length; i++) {
const ch = i < s.length ? s.charCodeAt(i) : 32;
if ((ch >= 48 && ch <= 57) || (ch >= 65 && ch <= 90)) cur += s.charAt(i);
else if (cur) { if ((cur.length >= 2 && cur.length <= 4 && cur.charAt(cur.length - 1) === "D" && isDigitsOnly(cur.slice(0, -1))) || (cur === "D" && pr.length >= 1 && pr.length <= 3 && isDigitsOnly(pr))) return true; pr = cur; cur = ""; }
}
return false;
}
function calcLegTolls(leg) {
const steps = (leg && leg.steps) || [], tS = [], qS = []; let tK = 0, qK = 0, uK = 0, tH = 0;
steps.forEach((st) => {
const cs = (st.geometry && st.geometry.coordinates) || [], ixs = st.intersections || [], nm = normStr(st.name || ""), rf = String(st.ref || ""), dK = Number(st.distance || 0) / 1000;
let tI = 0; ixs.forEach((ix) => { if (((ix && ix.classes) || []).indexOf("toll") !== -1) tI++; });
const eU = URB_T.some((w) => nm.indexOf(w) !== -1) || nm.indexOf("autopista urbana") !== -1, cN = ["autopista", "cuota", "atlixcayotl", "siglo xxi", "libramiento noreste"].some((w) => nm.indexOf(w) !== -1);
const hT = tI > 0 || eU, hQ = hT || hasDRef(rf) || cN;
if (hT) { tH += Math.max(1, tI); tK += dK; if (eU) uK += dK; pushSegs(tS, cs); }
if (hQ) { qK += dK; pushSegs(qS, cs); }
});
let mxn = 0; const ns = [];
if (tS.length || qS.length) MX_CASETAS.forEach((c) => { const hit = c.e === 1 ? (tS.length > 0 && minSegKm(c.a, c.o, tS) <= 0.85) : ((tS.length > 0 && minSegKm(c.a, c.o, tS) <= 2.6) || (qS.length > 0 && minSegKm(c.a, c.o, qS) <= 2.5)); if (hit && ns.indexOf(c.n) === -1) { mxn += c.m; ns.push(c.n); } });
if (!ns.length && (tH > 0 || uK >= 0.8 || qK >= 18)) { mxn += Math.max(48, Math.round((Math.max(tK, qK, uK) * 2.35) / 5) * 5); ns.push(uK >= 0.8 ? "Vía urbana de cuota" : "Autopista de cuota"); }
else if (ns.length && qK - ns.length * 145 >= 80) mxn += Math.round(((qK - ns.length * 145) * 2.2) / 5) * 5;
return { mxn: mxn, names: ns, tollKm: Number(Math.max(tK, qK).toFixed(1)) };
}
function offlineTolls(a, b) {
const d = distKm(a.lat, a.lng, b.lat, b.lng); if (d < 14) return { mxn: 0, names: [] };
const sg = [], rad = Math.min(11, Math.max(3.2, d * 0.1)); pushSegs(sg, [[a.lng, a.lat], [b.lng, b.lat]]);
let mxn = 0; const ns = [];
MX_CASETAS.forEach((c) => { if (c.e === 0 && ns.indexOf(c.n) === -1 && distKm(a.lat, a.lng, c.a, c.o) < d && distKm(b.lat, b.lng, c.a, c.o) < d && minSegKm(c.a, c.o, sg) <= rad) { mxn += c.m; ns.push(c.n); } });
return { mxn: mxn, names: ns };
}
function tollBoxHtml(o, md) {
const tm = Number((o && o.tollMxn) || 0), tot = Number(o.mxn || o.price || 0);
if (tm <= 0) return md === "qt" ? '<div class="tollFreeNote">🛣️ Ruta libre sin casetas · Solo tarifa normal ($' + tot + ' MXN)</div>' : (md === "pAct" && tot > 0 ? '<div class="tollFreeNote" style="margin-top:8px;">Tarifa normal del viaje: <b>$' + tot + ' MXN</b> (sin casetas)</div>' : "");
const bs = Number(o.baseMxn || o.basePrice || Math.max(0, tot - tm)), ti = Number(o.tollIda !== undefined ? o.tollIda : Math.round(tm / 2)), tv = Number(o.tollVuelta !== undefined ? o.tollVuelta : (tm - ti)), ds = String(o.tollDesc || "").trim();
const sD = window.RutaMedia ? window.RutaMedia.esc(ds) : ds, stA = md === "pAct" ? ' style="margin-top:8px;"' : (md === "dReq" ? ' style="margin-bottom:10px;"' : '');
return '<div class="tollBreakBox"' + stA + '><div class="tollHdr">🛣️ Tarifa normal + casetas (ida y regreso)</div><div class="tollRow"><span>Tarifa normal (' + o.km + ' km)</span><b>$' + bs + ' MXN</b></div><div class="tollRow"><span>Casetas de ida (origen → destino)</span><b>+$' + ti + ' MXN</b></div><div class="tollRow"><span>Casetas de regreso al lugar de inicio</span><b>+$' + tv + ' MXN</b></div><div class="tollTotRow"><span>Total a cobrar</span><b>$' + tot + ' MXN</b></div>' + (sD ? '<div class="tollSub">Casetas: ' + sD + '</div>' : '') + '</div>';
}
function raceOk(p1, p2) { return new Promise((res, rej) => { let lf = 2, dn = false; const ok = (v) => { if (!dn) { dn = true; res(v); } }, bd = (e) => { lf--; if (!lf && !dn) rej(e); }; p1.then(ok, bd); p2.then(ok, bd); }); }
async function fetchOsrmCoords(coords) {
const q = "/route/v1/driving/" + coords + "?overview=false&geometries=geojson&steps=true";
const go = async (sv, ms) => { const j = await (await fetchQuick(P + sv + q, ms)).json(), rt = j && j.routes && j.routes[0]; if (!rt || !rt.legs || !rt.legs[0]) throw new Error("noL"); return rt; };
return await raceOk(go(OS, 7000), go(OS2, 7500));
}
async function calcOsrm(a, b) {
try {
let l0 = null, l1 = null, c2 = a.lng + "," + a.lat + ";" + b.lng + "," + b.lat;
try { const rt = await fetchOsrmCoords(c2 + ";" + a.lng + "," + a.lat); l0 = rt.legs[0]; l1 = rt.legs[1] || l0; }
catch (e1) { const pr = await Promise.all([fetchOsrmCoords(c2), fetchOsrmCoords(b.lng + "," + b.lat + ";" + a.lng + "," + a.lat)]); l0 = pr[0].legs[0]; l1 = pr[1].legs[0]; }
const pts = []; (l0.steps || []).forEach((s) => { ((s.geometry && s.geometry.coordinates) || []).forEach((c) => { const la = c[1], ln = c[0], p = pts[pts.length - 1]; if (!p || p[0] !== la || p[1] !== ln) pts.push([la, ln]); }); });
const km = Number((l0.distance / 1000).toFixed(1)), min = Math.max(1, Math.round(l0.duration / 60)), bs = calcRutaFare(km), ida = calcLegTolls(l0), vta = l1 ? calcLegTolls(l1) : ida;
let tI = ida.mxn, tV = vta.mxn; if (tI > 0 && !tV) tV = tI; if (tV > 0 && !tI) tI = tV;
const tm = tI + tV, aN = []; ida.names.concat(vta.names).forEach((n) => { if (n && aN.indexOf(n) === -1) aN.push(n); });
return { km: km, min: min, baseMxn: bs, tollIda: tI, tollVuelta: tV, tollMxn: tm, tollDesc: aN.slice(0, 4).join(" · "), mxn: bs + tm, pts: pts.length >= 2 ? pts : [[a.lat, a.lng], [b.lat, b.lng]] };
} catch (e) {
const km = Number((distKm(a.lat, a.lng, b.lat, b.lng) * 1.22).toFixed(1)), bs = calcRutaFare(km), fb = offlineTolls(a, b), tm = fb.mxn * 2;
return { km: km, min: Math.max(2, Math.round(km * 1.6)), baseMxn: bs, tollIda: fb.mxn, tollVuelta: fb.mxn, tollMxn: tm, tollDesc: fb.names.slice(0, 4).join(" · "), mxn: bs + tm, pts: [[a.lat, a.lng], [b.lat, b.lng]] };
}
}`;
js = span(js, "function calcLegTolls(leg) {", "[[a.lat, a.lng], [b.lat, b.lng]] };" + NL + "}" + NL + "}", casFnsV2, "casV2");
js = must(js, `esc(S.describeRutaTariff(st.quote.km)) + '</span></div><strong`, `(st.quote.tollMxn > 0 ? ('Tarifa $' + st.quote.baseMxn + ' + Casetas $' + st.quote.tollMxn) : esc(S.describeRutaTariff(st.quote.km))) + '</span></div><strong`, "qtSub");
js = must(js, `st.quote.mxn + ' MXN</button>'`, `st.quote.mxn + ' MXN' + (st.quote.tollMxn > 0 ? ' (incluye casetas)' : '') + '</button>'`, "btnCasLbl");
write("/tmp/ruta-combined-check.js", js);
let html = read("site/index.html");
const casCss2 = ` .tollHdr{font-size:11px;font-weight:900;color:#92400e;text-transform:uppercase;letter-spacing:0.03em;margin-bottom:2px;} .tollTotRow{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:12.5px;font-weight:900;color:#0f172a;border-top:1px dashed #f59e0b;padding-top:4px;margin-top:2px;} .tollTotRow b{color:#047857;font-size:13.5px;font-weight:900;} .tollFreeNote{background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:6px 10px;font-size:11.5px;font-weight:700;color:#475569;}`;
html = must(html, "</style>", casCss2 + NL + "</style>", "casCss2");
const mk = `if (window.RutaNative) document.documentElement.classList.add("native-apk");`, mp = html.indexOf(mk), ce = html.indexOf(NL, mp), ct = html.slice(mp + mk.length, ce), ot = ct.replace("/", "");
html = html.slice(0, ce) + NL + "  " + ot + NL + js + NL + ct + NL + html.slice(html.indexOf("</body>"));
write("site/index.html", html);
console.log("v36-z5 round-trip casetas v2 OK", html.length);
