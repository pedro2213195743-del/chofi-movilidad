import fs from "node:fs";
const NL = `
`, read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8"), rep = (s, a, b) => s.split(a).join(b);
const must = (s, a, b, l) => { if (s.indexOf(a) === -1) throw new Error("Miss:" + l); return s.split(a).join(b); };
const after = (s, a, add, l) => must(s, a, a + add, l);
let js = read("/tmp/ruta-combined-check.js");
const sugS = js.indexOf("function renderSuggestItemsHtml("), sugE = js.indexOf("function renderBatteryBannerHtml(");
if (sugS === -1 || sugE === -1) throw new Error("Miss:sugM");
const cleanSugFn = `function renderSuggestItemsHtml(hits, actName, icon, isLoading) {
let html = isLoading ? '<div style="font-size:11.5px;color:#1d4ed8;font-weight:700;margin-top:6px;">🗺️ Buscando en Google Maps…</div>' : '';
if (hits && hits.length) {
html += '<div class="suggestList">' + hits.map((h, origIdx) => '<button type="button" class="suggestItem" data-act="' + actName + '" data-idx="' + origIdx + '"><span style="margin-top:2px;">' + hitIcon(h, icon) + '</span><div style="min-width:0;flex:1;"><b>' + esc(h.name) + '</b>' + (h.kind === "poi" ? '<span class="poiTag">Lugar</span>' : ((h.precision || 0) >= 2 ? '<span class="exactTag">Exacta</span>' : '')) + '<div style="margin-top:3px;display:flex;flex-wrap:wrap;gap:4px;align-items:center;">' + (h.colonia ? '<span class="coloniaBadge">📍 ' + esc(S.formatColoniaLabel(h.colonia)) + '</span>' : '') + (h.cp ? '<span class="cpBadge">C.P. ' + esc(h.cp) + '</span>' : '') + '</div><small>' + esc(h.sub) + '</small></div></button>').join("") + '</div>';
}
return html;
}
`;
js = js.slice(0, sugS) + cleanSugFn + js.slice(sugE);
js = must(js, `'<div class="addrHelperRow"><input id="origColInp" class="miniInput" value="' + esc(st.origCol || "") + '" placeholder="Colonia o C.P." autocomplete="off" autocorrect="off" spellcheck="false" /><input id="origNumInp" class="miniInput" value="' + esc(st.origNum || "") + '" placeholder="Referencia" autocomplete="off" autocorrect="off" spellcheck="false" /></div>' +`, ``, "rmOrigHlp");
js = must(js, `'<div class="addrHelperRow"><div style="position:relative;display:flex;align-items:center;"><input id="destColInp" class="miniInput" style="padding-right:26px;" value="' + esc(st.destCol || "") + '" placeholder="Colonia o C.P." autocomplete="off" autocorrect="off" spellcheck="false" />' + (st.destCol ? '<button type="button" data-act="clr-dest-col" style="position:absolute;right:5px;border:none;background:none;color:#64748b;font-weight:900;cursor:pointer;padding:2px 4px;">✕</button>' : '') + '</div><input id="destNumInp" class="miniInput" value="' + esc(st.destNum || "") + '" placeholder="Referencia" autocomplete="off" autocorrect="off" spellcheck="false" /></div><div id="destSuggestWrap">'`, `'<div id="destSuggestWrap">'`, "rmDestHlp");
const bpS = js.indexOf("  function bindPassengerInputs() {"), rcS = js.indexOf("let wakeRef=null,otpTm=null;");
if (bpS === -1 || rcS === -1) throw new Error("Miss:bpM");
const cleanBind = `  function bindPassengerInputs() {
const di = document.getElementById("destInp"), oi = document.getElementById("origInp");
if (di) { di.oninput = (ev) => { st.destQuery = ev.target.value; scheduleDestSearch(false); }; di.onkeydown = (ev) => { if (ev.key === "Enter") { ev.preventDefault(); scheduleDestSearch(true); } }; }
if (oi) { oi.oninput = (ev) => { st.origQuery = ev.target.value; scheduleOrigSearch(false); }; oi.onkeydown = (ev) => { if (ev.key === "Enter") { ev.preventDefault(); scheduleOrigSearch(true); } }; }
}
`;
js = js.slice(0, bpS) + cleanBind + js.slice(rcS);
js = rep(js, `, oc = document.getElementById("origColInp"), on = document.getElementById("origNumInp")`, ``);
js = rep(js, `if (oc) st.origCol = oc.value; if (on) st.origNum = on.value;`, ``);
js = rep(js, `, dc = document.getElementById("destColInp"), dn = document.getElementById("destNumInp")`, ``);
js = rep(js, `if (dc) st.destCol = dc.value; if (dn) st.destNum = dn.value;`, ``);
const gmTileBlock = `const gmUrl = ["ht" + "tps:", "", "{s}." + ["google", "com"].join("."), "vt", "lyrs=m&hl=es&gl=MX&scale=2&x={x}&y={y}&z={z}"].join("/").replace("/lyrs=", "?lyrs=");
const gmLayer = L.tileLayer(gmUrl, { subdomains: ["mt0", "mt1", "mt2", "mt3"], maxZoom: 20 }).addTo(map);
let gmTileErrs = 0, gmFbAdded = false;
gmLayer.on("tileerror", () => { gmTileErrs++; if (gmTileErrs >= 4 && !gmFbAdded) { gmFbAdded = true; L.tileLayer(S.TILE_URL, { maxZoom: 19 }).addTo(map); } });`;
js = must(js, `L.tileLayer(S.TILE_URL, { maxZoom: 19 }).addTo(map);`, gmTileBlock, "gmTiles");
js = must(js, `pOut = L.polyline(res.pts, { color: "#0f172a", weight: 6, opacity: 0.9 }).addTo(map);` + NL + `    pInn = L.polyline(res.pts, { color: "#10b981", weight: 3, opacity: 1 }).addTo(map);`, `pOut = L.polyline(res.pts, { color: "#174ea6", weight: 7, opacity: 0.9 }).addTo(map); pInn = L.polyline(res.pts, { color: "#4285f4", weight: 4, opacity: 1 }).addTo(map);`, "gmPoly");
const oldScoreBlk = `const scored = rawItems.map((it) => {
const nAll = normStr(it.name + " " + (it.street || "") + " " + (it.colonia || "") + " " + (it.cp || ""));
let sc = it.scoreBoost || 0, m = 0;
qWords.forEach((w) => { if (normStr(it.name).indexOf(w) !== -1) { sc += 34; m++; } else if (nAll.indexOf(w) !== -1) { sc += 18; m++; } });
if (qWords.length && m === qWords.length) sc += 38;
if (colNorm && normStr(it.colonia).indexOf(colNorm) !== -1) sc += 120;
if (cpFilter && it.cp === cpFilter) sc += 130;
if (it.fromGoogle) sc += 55;
sc -= Math.min(35, distKm(b.lat, b.lng, it.lat, it.lng) * 1.4);
return { it: it, sc: sc };
});`;
const newScoreBlk = `const hasFullMatch = qWords.length >= 2 && rawItems.some((it) => { const nA = normStr(it.name + " " + (it.street || "") + " " + (it.colonia || "")); return qWords.every((w) => nA.indexOf(w) !== -1); });
const poolItems = hasFullMatch ? rawItems.filter((it) => { const nA = normStr(it.name + " " + (it.street || "") + " " + (it.colonia || "")); return qWords.every((w) => nA.indexOf(w) !== -1); }) : rawItems;
const qPhrase = qWords.join(" ");
const scored = poolItems.map((it) => {
const nTitle = normStr(it.name), nAll = normStr(it.name + " " + (it.street || "") + " " + (it.colonia || "") + " " + (it.cp || ""));
let sc = it.scoreBoost || 0, mT = 0, mA = 0;
qWords.forEach((w) => { if (nTitle.indexOf(w) !== -1) { sc += 55; mT++; mA++; } else if (nAll.indexOf(w) !== -1) { sc += 20; mA++; } else sc -= 95; });
if (qWords.length && mT === qWords.length) sc += 180;
else if (qWords.length && mA === qWords.length) sc += 90;
if (qPhrase && nTitle.indexOf(qPhrase) !== -1) sc += 120;
if (colNorm && normStr(it.colonia).indexOf(colNorm) !== -1) sc += 120;
if (cpFilter && it.cp === cpFilter) sc += 130;
if (it.fromGoogle) sc += 55;
sc -= Math.min(35, distKm(b.lat, b.lng, it.lat, it.lng) * 1.4);
return { it: it, sc: sc };
});`;
js = must(js, oldScoreBlk, newScoreBlk, "scFix");
js = must(js, `showToast(dp.channel==="whatsapp_real"?"💬":"📲",dp.channel==="whatsapp_real"?"Código enviado por WhatsApp":"SMS enviado a tu teléfono","Revisa los mensajes en +52 "+tPh);`, ``, "noOtpToast1");
js = must(js, `showToast("✅","Teléfono verificado","+52 "+tPh);`, ``, "noOtpToast2");
js = must(js, `+ (okOtpP ? ' · OTP ✅' : '')`, ``, "rmOtpBadgeP");
js = must(js, `+ (okOtpD ? ' · OTP ✅' : '')`, ``, "rmOtpBadgeD");
js = must(js, `st.otpDeliveryNote=dp.channel==="whatsapp_real"?("💬 Código enviado a tu WhatsApp +52 "+tPh+"."):("📲 SMS real enviado a tu celular +52 "+tPh+". Revisa tu app de Mensajes SMS.");`, `st.otpDeliveryNote="📲 Código enviado únicamente por SMS a +52 "+tPh+". Revisa tu app de Mensajes.";`, "smsOnlyNote");
write("/tmp/ruta-combined-check.js", js);
let html = read("site/index.html");
const fixCss = ` html,body{width:100%;max-width:100vw;overflow-x:hidden!important;} .appPage,.card,#mainSection,#workPanel,#authSection{width:100%;max-width:100%;min-width:0;overflow-x:hidden;box-sizing:border-box;} #workPanel>div{grid-template-columns:minmax(0,1fr)!important;width:100%;max-width:100%;min-width:0;} #workPanel>div>*{min-width:0;max-width:100%;} .destBox{display:flex;align-items:center;gap:6px;width:100%;max-width:100%;padding:7px 8px;box-sizing:border-box;} .destInput{flex:1 1 0%!important;width:0!important;min-width:0!important;} .suggestList,.suggestItem{width:100%;max-width:100%;min-width:0;box-sizing:border-box;} .suggestItem b,.suggestItem small{overflow-wrap:anywhere;word-break:break-word;white-space:normal;} .colChipRow,.addrHelperRow{display:none!important;} .pinOrig{width:20px;height:20px;border-radius:50%;background:#1a73e8;border:3px solid #ffffff;box-shadow:0 0 0 6px rgba(26,115,232,0.26),0 2px 6px rgba(15,23,42,0.35);} .pinDest{width:22px;height:22px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#ea4335;border:2.5px solid #ffffff;box-shadow:0 3px 8px rgba(15,23,42,0.38);}`;
html = after(html, `.mapPickBar{background:#ecfdf5;border:1.5px solid #10b981;border-radius:13px;padding:9px 11px;margin-bottom:8px;}`, fixCss, "css364");
const mk = `if (window.RutaNative) document.documentElement.classList.add("native-apk");`, mp = html.indexOf(mk), ce = html.indexOf(NL, mp), ct = html.slice(mp + mk.length, ce), ot = ct.replace("/", "");
html = html.slice(0, ce) + NL + "  " + ot + NL + js + NL + ct + NL + html.slice(html.indexOf("</body>"));
write("site/index.html", html);
let g = read("gen-android-v36.mjs");
g = rep(rep(g, "versionCode = 24", "versionCode = 26"), 'versionName = "36.3.0"', 'versionName = "36.5.0"');
write("gen-android-v36.mjs", g);
console.log("v36-m OK", html.length, g.length);
