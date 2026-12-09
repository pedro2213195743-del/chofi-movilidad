import fs from "node:fs";
const NL = `
`, read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8"), rep = (s, a, b) => s.split(a).join(b);
const must = (s, a, b, l) => { if (s.indexOf(a) === -1) throw new Error("Miss:" + l); return s.split(a).join(b); };
const after = (s, a, add, l) => must(s, a, a + add, l);
let js = read("/tmp/ruta-combined-check.js");
js = rep(js, `if (h.colonia && !st.destCol) st.destCol = h.colonia;`, ``);
const sugStart = js.indexOf(`  function renderSuggestItemsHtml(hits, actName, icon, isLoading) {`);
const authStart = js.indexOf(`function renderBatteryBannerHtml(`);
if (sugStart === -1 || authStart === -1) throw new Error("Miss:sugUi");
const newSugFn = `function renderSuggestItemsHtml(hits, actName, icon, isLoading, activeChip) {
let html = isLoading ? '<div style="font-size:11.5px;color:#059669;font-weight:700;margin-top:5px;">🔎 Verificando colonias y C.P. exactos en Puebla…</div>' : '';
if (hits && hits.length) {
const cols = [];
hits.forEach((h) => { const c = String(h.colonia || "").trim(); if (c && !cols.some((u) => u.toLowerCase() === c.toLowerCase())) cols.push(c); });
const sel = String(activeChip || "").trim();
const shown = sel ? hits.filter((h) => String(h.colonia || "").toLowerCase() === sel.toLowerCase()) : hits;
const list = shown.length ? shown : hits;
const chipAct = actName === "pick-orig" ? "chip-orig-col" : "chip-dest-col";
if (cols.length >= 2) {
html += '<div class="colChipRow"><span class="colChipLbl">🏘️ Colonia:</span><button type="button" data-act="' + chipAct + '" data-col="" class="' + (!sel ? 'colChip active' : 'colChip') + '">Todas (' + hits.length + ')</button>' + cols.map((c) => '<button type="button" data-act="' + chipAct + '" data-col="' + esc(c) + '" class="' + (sel.toLowerCase() === c.toLowerCase() ? 'colChip active' : 'colChip') + '">' + esc(S.formatColoniaLabel(c)) + '</button>').join("") + '</div>';
}
html += '<div class="suggestList">' + list.map((h) => {
const origIdx = hits.indexOf(h);
return '<button type="button" class="suggestItem" data-act="' + actName + '" data-idx="' + origIdx + '"><span style="margin-top:2px;">' + hitIcon(h, icon) + '</span><div style="min-width:0;flex:1;"><b>' + esc(h.name) + '</b>' + (h.kind === "poi" ? '<span class="poiTag">Lugar</span>' : ((h.precision || 0) >= 2 ? '<span class="exactTag">Exacta</span>' : '')) + '<div style="margin-top:3px;display:flex;flex-wrap:wrap;gap:4px;align-items:center;">' + (h.colonia ? '<span class="coloniaBadge">📍 ' + esc(S.formatColoniaLabel(h.colonia)) + '</span>' : '<span class="coloniaBadge" style="background:#f1f5f9;color:#475569;border-color:#cbd5e1;">Sin colonia</span>') + (h.cp ? '<span class="cpBadge">C.P. ' + esc(h.cp) + '</span>' : '') + '</div>' + (h.crossRef ? '<span class="crossRefTxt">🧭 ' + esc(h.crossRef) + '</span>' : '') + '<small>' + esc(h.sub) + '</small></div></button>';
}).join("") + '</div>';
}
return html;
}
`;
js = js.slice(0, sugStart) + newSugFn + js.slice(authStart);
js = must(js, `renderSuggestItemsHtml(st.origHits, "pick-orig", "📍", st.origLoading)`, `renderSuggestItemsHtml(st.origHits, "pick-orig", "📍", st.origLoading, st.origChipCol)`, "oSg1");
js = must(js, `renderSuggestItemsHtml(st.destHits, "pick-dest", "🏁", st.destLoading)`, `renderSuggestItemsHtml(st.destHits, "pick-dest", "🏁", st.destLoading, st.destChipCol)`, "dSg1");
js = must(js, `'<label class="fieldLabel">¿A dónde vamos?</label>'`, `'<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;"><label class="fieldLabel" style="margin-bottom:0;">¿A dónde vamos?</label><button type="button" data-act="toggle-map-pick" data-target="dest" class="ghostBtn" style="padding:4px 9px;font-size:11px;' + (st.mapPickMode === "dest" ? 'background:#10b981;color:#fff;border-color:#10b981;' : '') + '">🎯 ' + (st.mapPickMode === "dest" ? "Cerrar mira" : "Elegir en mapa") + '</button></div>' + (st.mapPickMode ? '<div class="mapPickBar"><div style="font-size:12px;font-weight:800;color:#065f46;">🎯 Mueve el mapa para apuntar la mira en tu calle y colonia exacta:</div><div id="mapPickLiveLbl" style="font-size:12.5px;font-weight:900;color:#0f172a;margin-top:3px;">' + esc(st.mapPickLabel || "Localizando centro del mapa…") + '</div><div style="display:flex;gap:6px;margin-top:7px;"><button type="button" data-act="confirm-map-pick" class="btnPrimary" style="height:38px;font-size:12.5px;">✅ Confirmar ' + (st.mapPickMode === "orig" ? "punto de partida" : "este destino") + '</button><button type="button" data-act="cancel-map-pick" class="ghostBtn" style="height:38px;">Cancelar</button></div></div>' : '')`, "dHdr");
js = must(js, `<button type="button" data-act="orig-gps" class="ghostBtn" style="padding:4px 8px;font-size:11px;">📍 GPS</button>`, `<button type="button" data-act="orig-gps" class="ghostBtn" style="padding:4px 8px;font-size:11px;">📍 GPS</button><button type="button" data-act="toggle-map-pick" data-target="orig" class="ghostBtn" style="padding:4px 8px;font-size:11px;' + (st.mapPickMode === "orig" ? 'background:#10b981;color:#fff;border-color:#10b981;' : '') + '">🎯 Mapa</button>`, "oHdr");
js = must(js, `'<div id="destSuggestWrap">' + renderSuggestItemsHtml(st.destHits, "pick-dest", "🏁", st.destLoading, st.destChipCol) + '</div>' +` + NL + `        '<div class="addrHelperRow">' +` + NL + `          '<input id="destColInp" class="miniInput" value="' + esc(st.destCol || "") + '" placeholder="Colonia (opcional, ej. Castillotla)" />' +` + NL + `          '<input id="destNumInp" class="miniInput" value="' + esc(st.destNum || "") + '" placeholder="Referencia opcional (ej. portón blanco)" />' +` + NL + `        '</div>'`, `'<div class="addrHelperRow"><div style="position:relative;display:flex;align-items:center;"><input id="destColInp" class="miniInput" style="padding-right:26px;" value="' + esc(st.destCol || "") + '" placeholder="🏘️ Colonia o C.P. (ej. Castillotla o 72498)" />' + (st.destCol ? '<button type="button" data-act="clr-dest-col" style="position:absolute;right:5px;border:none;background:none;color:#64748b;font-weight:900;cursor:pointer;padding:2px 4px;">✕</button>' : '') + '</div><input id="destNumInp" class="miniInput" value="' + esc(st.destNum || "") + '" placeholder="🏠 Referencia (ej. portón blanco)" /></div><div id="destSuggestWrap">' + renderSuggestItemsHtml(st.destHits, "pick-dest", "🏁", st.destLoading, st.destChipCol) + '</div>'`, "dHelper");
js = must(js, `placeholder="Calle y número, negocio o esquina (ej. 143 D Poniente 1932)…"`, `placeholder="Calle y núm. + colonia o C.P. (ej. 143 D Pte 1932 Castillotla)…"`, "dPh");
js = must(js, `placeholder="Colonia o barrio (opcional)"`, `placeholder="🏘️ Colonia o C.P. (ej. 72498)"`, "oPh");
js = must(js, `destQuery: "", destCol: "", destNum: "", destHits: [], destLoading: false,`, `destQuery: "", destCol: "", destNum: "", destHits: [], destLoading: false, destChipCol: "", origChipCol: "", mapPickMode: "", mapPickLat: 0, mapPickLng: 0, mapPickLabel: "",`, "stInit");
js = must(js, `st.destHits = await S.searchAddresses(st.destQuery, st.origin, st.destCol, st.destNum);`, `st.destChipCol = ""; st.destHits = await S.searchAddresses(st.destQuery, st.origin, st.destCol, st.destNum);`, "rstDChip");
js = must(js, `st.origHits = await S.searchAddresses(st.origQuery, st.origin, st.origCol, st.origNum);`, `st.origChipCol = ""; st.origHits = await S.searchAddresses(st.origQuery, st.origin, st.origCol, st.origNum);`, "rstOChip");
const mapMoveHook = `let pickDeb = null;
function syncMapCrosshairDom() {
const mc = document.querySelector(".mapCard"), ov = document.getElementById("mapCrosshairOverlay");
if (mc) mc.className = st.mapPickMode ? "mapCard picking" : "mapCard";
if (ov) ov.className = st.mapPickMode ? "mapCrosshair" : "mapCrosshair hidden";
if (map) setTimeout(() => map.invalidateSize(), 50);
}
function updateCrosshairCenter() {
if (!map || !st.mapPickMode) return;
const c = map.getCenter(); st.mapPickLat = c.lat; st.mapPickLng = c.lng;
const lblEl = document.getElementById("mapPickLiveLbl"); if (lblEl) lblEl.textContent = "Verificando calle y colonia exacta…";
if (pickDeb) clearTimeout(pickDeb);
pickDeb = setTimeout(async () => {
const lbl = await S.revGeo(c.lat, c.lng); st.mapPickLabel = lbl;
const el2 = document.getElementById("mapPickLiveLbl"); if (el2) el2.textContent = lbl;
}, 220);
}
`;
js = must(js, `  function ensureMap() {`, mapMoveHook + `  function ensureMap() {`, "mHook1");
js = after(js, `L.tileLayer(S.TILE_URL, { maxZoom: 19 }).addTo(map);`, ` map.on("moveend", () => { if (st.mapPickMode) updateCrosshairCenter(); });`, "mHook2");
js = after(js, `wp.innerHTML = V.renderPassengerHtml(st, pR);`, ` syncMapCrosshairDom();`, "mHook3");
const clickHooks = `if (a === "chip-dest-col") { st.destChipCol = b.getAttribute("data-col") || ""; refreshDestSuggestDom(); return; }
if (a === "chip-orig-col") { st.origChipCol = b.getAttribute("data-col") || ""; refreshOrigSuggestDom(); return; }
if (a === "clr-dest-col") { st.destCol = ""; st.destChipCol = ""; render(); if (st.destQuery.trim().length >= 2) scheduleDestSearch(true); return; }
if (a === "toggle-map-pick") {
const tgt = b.getAttribute("data-target") || "dest";
if (st.mapPickMode === tgt) { st.mapPickMode = ""; render(); return; }
st.mapPickMode = tgt; ensureMap();
const pt = tgt === "orig" ? st.origin : (st.dest || st.origin);
if (map && pt) map.setView([pt.lat, pt.lng], 17);
st.mapPickLat = pt.lat; st.mapPickLng = pt.lng; st.mapPickLabel = "Moviendo mira al punto exacto…";
render(); updateCrosshairCenter(); return;
}
if (a === "cancel-map-pick") { st.mapPickMode = ""; render(); return; }
if (a === "confirm-map-pick" && st.mapPickMode) {
const lat = st.mapPickLat || (map ? map.getCenter().lat : st.origin.lat), lng = st.mapPickLng || (map ? map.getCenter().lng : st.origin.lng);
const lbl = (st.mapPickLabel && st.mapPickLabel.indexOf("Moviendo") === -1 && st.mapPickLabel.indexOf("Verificando") === -1) ? st.mapPickLabel : (await S.revGeo(lat, lng));
if (st.mapPickMode === "orig") { st.origin = { lat: lat, lng: lng, label: S.attachNumRef(lbl, st.origNum) }; st.editingOrig = false; st.origHits = []; }
else { st.destBaseLabel = lbl; const full = S.attachNumRef(lbl, st.destNum); st.dest = { lat: lat, lng: lng, label: full }; st.destQuery = full; st.destHits = []; }
st.mapPickMode = ""; await updateRoute(); render(); return;
}
`;
js = must(js, `if (a === "tab-p"`, clickHooks + `if (a === "tab-p"`, "clkHooks");
js = must(js, `st.destQuery = ""; st.destCol = "";`, `st.destChipCol = ""; st.mapPickMode = ""; st.destQuery = ""; st.destCol = "";`, "clrHooks");
write("/tmp/ruta-combined-check.js", js);
let html = read("site/index.html");
html = after(html, `.maskedSecret{-webkit-text-security:disc;}`, ` .bgStatusPill{display:none!important;} .cpBadge{display:inline-block;background:#eff6ff;color:#1d4ed8;border:1px solid #bfdbfe;font-size:10.5px;font-weight:800;padding:1.5px 6px;border-radius:999px;} .colChipRow{display:flex;align-items:center;gap:5px;overflow-x:auto;padding:7px 2px 3px;scrollbar-width:none;} .colChipLbl{font-size:10.5px;font-weight:800;color:#475569;white-space:nowrap;} .colChip{border:1px solid #cbd5e1;background:#f8fafc;color:#334155;border-radius:999px;padding:4px 9px;font-size:11px;font-weight:800;white-space:nowrap;cursor:pointer;flex-shrink:0;} .colChip.active{background:#0f172a;color:#fff;border-color:#0f172a;} .mapCard.picking{height:265px;border:2px solid #10b981;} .mapCrosshair{position:absolute;inset:0;z-index:480;pointer-events:none;display:flex;align-items:center;justify-content:center;} .mapCrossPin{font-size:28px;transform:translateY(-12px);filter:drop-shadow(0 3px 6px rgba(15,23,42,0.35));} .mapPickBar{background:#ecfdf5;border:1.5px solid #10b981;border-radius:13px;padding:9px 11px;margin-bottom:8px;}`, "css362");
html = must(html, `<div id="mapCanvas" class="mapCanvas"></div>`, `<div id="mapCanvas" class="mapCanvas"></div><div id="mapCrosshairOverlay" class="mapCrosshair hidden"><div class="mapCrossPin">🎯</div></div>`, "xhairHtml");
const mk = `if (window.RutaNative) document.documentElement.classList.add("native-apk");`, mp = html.indexOf(mk), ce = html.indexOf(NL, mp), ct = html.slice(mp + mk.length, ce), ot = ct.replace("/", "");
html = html.slice(0, ce) + NL + "  " + ot + NL + js + NL + ct + NL + html.slice(html.indexOf("</body>"));
write("site/index.html", html);
console.log("v36-i OK", html.length);
