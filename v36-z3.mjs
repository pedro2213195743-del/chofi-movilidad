import fs from "node:fs";
const NL = `
`, read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8");
const must = (s, a, b, l) => { if (s.indexOf(a) === -1) throw new Error("Miss:" + l); return s.split(a).join(b); };
const span = (s, a, b, to, l) => { const i = s.indexOf(a); if (i === -1 || s.lastIndexOf(a) !== i) throw new Error("Amb:" + l); const j = s.indexOf(b, i + a.length); if (j === -1) throw new Error("End:" + l); return s.slice(0, i) + to + s.slice(j + b.length); };
let js = read("/tmp/ruta-combined-check.js");
const tollFns = `function segKm(pA, pO, aA, aO, bA, bO) { const cs = Math.cos((pA * Math.PI) / 180), x = (pO - aO) * cs, y = pA - aA, dx = (bO - aO) * cs, dy = bA - aA, l2 = dx * dx + dy * dy, t = l2 > 0 ? Math.max(0, Math.min(1, (x * dx + y * dy) / l2)) : 0; return Math.hypot(x - t * dx, y - t * dy) * 111.32; }
function minSegKm(pA, pO, sg) { let b = 9999; for (let i = 0; i < sg.length; i++) { const s = sg[i]; if (pA < s[4] - 0.012 || pA > s[5] + 0.012 || pO < s[6] - 0.015 || pO > s[7] + 0.015) continue; const d = segKm(pA, pO, s[0], s[1], s[2], s[3]); if (d < b) b = d; if (b < 0.04) return b; } return b; }
function pushSegs(ar, cs) { for (let i = 0; i + 1 < cs.length; i++) { const a0 = cs[i][0], a1 = cs[i][1], b0 = cs[i + 1][0], b1 = cs[i + 1][1]; if (a1 !== b1 || a0 !== b0) ar.push([a1, a0, b1, b0, Math.min(a1, b1), Math.max(a1, b1), Math.min(a0, b0), Math.max(a0, b0)]); } }
const URB_T = ["segundo piso", "supervia", "circuito exterior mexiquense", "viaducto bicentenario", "viaducto elevado", "urbana norte", "urbana sur", "arco norte", "macrolibramiento", "libramiento de cuota", "siervo de la nacion"];
function calcLegTolls(leg) {
const steps = (leg && leg.steps) || [], tS = [], hS = []; let tKm = 0;
steps.forEach((st) => {
const cs = (st.geometry && st.geometry.coordinates) || [], ixs = st.intersections || [], nm = normStr(st.name || ""), rf = String(st.ref || "");
let tI = 0, mI = 0; ixs.forEach((ix) => { const cl = (ix && ix.classes) || []; if (cl.indexOf("toll") !== -1) tI++; if (cl.indexOf("motorway") !== -1) mI++; });
const eU = URB_T.some((w) => nm.indexOf(w) !== -1), hT = tI > 0 || eU;
if (hT) { tKm += (Number(st.distance || 0) / 1000) * (eU ? 1 : (tI / Math.max(1, ixs.length))); pushSegs(tS, cs); }
if (hT || /[0-9]{1,3}D/.test(rf) || (mI > 0 && (nm.indexOf("autopista") !== -1 || nm.indexOf("cuota") !== -1))) pushSegs(hS, cs);
});
let mxn = 0; const ns = [];
if (tS.length || hS.length) MX_CASETAS.forEach((c) => { const hit = c.e === 1 ? (tS.length > 0 && minSegKm(c.a, c.o, tS) <= 0.48) : ((tS.length > 0 && minSegKm(c.a, c.o, tS) <= 0.65) || (hS.length > 0 && minSegKm(c.a, c.o, hS) <= 0.24)); if (hit && ns.indexOf(c.n) === -1) { mxn += c.m; ns.push(c.n); } });
if (!ns.length && tKm >= 0.7) { mxn += Math.max(35, Math.round((tKm * 2.45) / 5) * 5); ns.push("Autopista de cuota"); }
else if (ns.length && tKm - ns.length * 55 >= 20) mxn += Math.round(((tKm - ns.length * 55) * 2.35) / 5) * 5;
return { mxn: mxn, names: ns, tollKm: Number(tKm.toFixed(1)) };
}
function tollBoxHtml(o, md) {
const tm = Number((o && o.tollMxn) || 0); if (tm <= 0) return "";
const tot = Number(o.mxn || o.price || 0), bs = Number(o.baseMxn || o.basePrice || Math.max(0, tot - tm)), ti = Number(o.tollIda || Math.round(tm / 2)), tv = Number(o.tollVuelta || (tm - ti)), ds = String(o.tollDesc || "").trim();
const sD = window.RutaMedia ? window.RutaMedia.esc(ds) : ds, stA = md === "pAct" ? ' style="margin-top:8px;"' : (md === "dReq" ? ' style="margin-bottom:10px;"' : '');
return '<div class="tollBreakBox"' + stA + '><div class="tollRow"><span>Tarifa del viaje (' + o.km + ' km)</span><b>$' + bs + ' MXN</b></div><div class="tollRow"><span>🛣️ Casetas (ida $' + ti + ' + vuelta $' + tv + ')</span><b>+$' + tm + ' MXN</b></div><div class="tollSub">Incluye regreso al punto donde inició el viaje' + (sD ? ' · ' + sD : '') + '</div></div>';
}
async function calcOsrm(a, b) {
try {
const j = await (await fetchQuick(P + OS + "/route/v1/driving/" + a.lng + "," + a.lat + ";" + b.lng + "," + b.lat + ";" + a.lng + "," + a.lat + "?overview=false&geometries=geojson&steps=true", 4500)).json(), rt = j && j.routes && j.routes[0], l0 = rt && rt.legs && rt.legs[0], l1 = rt && rt.legs && rt.legs[1];
if (!l0) throw new Error("noL");
const pts = []; (l0.steps || []).forEach((s) => { ((s.geometry && s.geometry.coordinates) || []).forEach((c) => { const la = c[1], ln = c[0], pr = pts[pts.length - 1]; if (!pr || pr[0] !== la || pr[1] !== ln) pts.push([la, ln]); }); });
const km = Number((l0.distance / 1000).toFixed(1)), min = Math.max(1, Math.round(l0.duration / 60)), baseMxn = calcRutaFare(km), ida = calcLegTolls(l0), vta = l1 ? calcLegTolls(l1) : ida, tollIda = ida.mxn, tollVuelta = vta.mxn, tollMxn = tollIda + tollVuelta, aN = [];
ida.names.concat(vta.names).forEach((n) => { if (n && aN.indexOf(n) === -1) aN.push(n); });
const tollDesc = aN.slice(0, 4).join(" · ") + (aN.length > 4 ? " +" + (aN.length - 4) : "");
return { km: km, min: min, baseMxn: baseMxn, tollIda: tollIda, tollVuelta: tollVuelta, tollMxn: tollMxn, tollDesc: tollDesc, mxn: baseMxn + tollMxn, pts: pts.length >= 2 ? pts : [[a.lat, a.lng], [b.lat, b.lng]] };
} catch (e) {
const km = Number(distKm(a.lat, a.lng, b.lat, b.lng).toFixed(1)), baseMxn = calcRutaFare(km);
return { km: km, min: Math.max(2, Math.round(km * 2.5)), baseMxn: baseMxn, tollIda: 0, tollVuelta: 0, tollMxn: 0, tollDesc: "", mxn: baseMxn, pts: [[a.lat, a.lng], [b.lat, b.lng]] };
}
}`;
js = span(js, "async function calcOsrm(a, b) {", "[[a.lat, a.lng], [b.lat, b.lng]] };" + NL + "    }" + NL + "  }", tollFns, "osrmToll");
js = must(js, "searchAddresses, calcOsrm,", "searchAddresses, calcOsrm, calcLegTolls, tollBoxHtml,", "expToll");
js = must(js, `esc(pR.pin) + '</div></div></div></div><div class="uiCard">' +`, `esc(pR.pin) + '</div></div></div>' + (S.tollBoxHtml ? S.tollBoxHtml(pR, "pAct") : '') + '</div><div class="uiCard">' +`, "pasActToll");
js = must(js, `<strong style="font-size:19px;">$' + st.quote.mxn + ' MXN</strong></div>' +` + NL + `            '<button type="button" data-act="req-ride"`, `<strong style="font-size:19px;">$' + st.quote.mxn + ' MXN</strong></div>' + (S.tollBoxHtml ? S.tollBoxHtml(st.quote, "qt") : '') +` + NL + `            '<button type="button" data-act="req-ride"`, "pasQtToll");
js = must(js, `<div><b>🏁 Destino:</b> ' + esc(dR.dest) + '</div></div>' +`, `<div><b>🏁 Destino:</b> ' + esc(dR.dest) + '</div></div>' + (S.tollBoxHtml ? S.tollBoxHtml(dR, "dAct") : '') +`, "drvActToll");
js = must(js, `<div>🏁 ' + esc(r.dest) + '</div></div><div style="display:grid;grid-template-columns:1fr 2fr;gap:8px;">`, `<div>🏁 ' + esc(r.dest) + '</div></div>' + (S.tollBoxHtml ? S.tollBoxHtml(r, "dReq") : '') + '<div style="display:grid;grid-template-columns:1fr 2fr;gap:8px;">`, "drvReqToll");
js = must(js, `if (!shown) st.quote = { km: res.km, min: res.min, mxn: res.mxn };`, `if (!shown) st.quote = { km: res.km, min: res.min, baseMxn: res.baseMxn || res.mxn, tollIda: res.tollIda || 0, tollVuelta: res.tollVuelta || 0, tollMxn: res.tollMxn || 0, tollDesc: res.tollDesc || "", mxn: res.mxn };`, "updQtToll");
js = must(js, `km: st.quote.km, min: st.quote.min, price: st.quote.mxn,`, `km: st.quote.km, min: st.quote.min, basePrice: st.quote.baseMxn || st.quote.mxn, tollIda: st.quote.tollIda || 0, tollVuelta: st.quote.tollVuelta || 0, tollMxn: st.quote.tollMxn || 0, tollDesc: st.quote.tollDesc || "", price: st.quote.mxn,`, "reqRideToll");
write("/tmp/ruta-combined-check.js", js);
let html = read("site/index.html");
const tollCss = ` .tollBreakBox{background:#fffbeb;border:1px solid #fde68a;border-radius:11px;padding:8px 10px;display:grid;gap:3px;} .tollRow{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:11.5px;color:#78350f;} .tollRow b{font-weight:900;color:#92400e;white-space:nowrap;} .tollSub{font-size:10.5px;font-weight:700;color:#b45309;line-height:1.25;}`;
html = must(html, "</style>", tollCss + NL + "</style>", "tollCss");
const mk = `if (window.RutaNative) document.documentElement.classList.add("native-apk");`, mp = html.indexOf(mk), ce = html.indexOf(NL, mp), ct = html.slice(mp + mk.length, ce), ot = ct.replace("/", "");
html = html.slice(0, ce) + NL + "  " + ot + NL + js + NL + ct + NL + html.slice(html.indexOf("</body>"));
write("site/index.html", html);
console.log("v36-z3 tolls OK", html.length);
await import("./v36-z4.mjs");
