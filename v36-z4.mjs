import fs from "node:fs";
const NL = `
`, read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8");
const must = (s, a, b, l) => { if (s.indexOf(a) === -1) throw new Error("Miss:" + l); return s.split(a).join(b); };
let g = read("gen-android-v36.mjs");
g = must(g, "versionCode = 34", "versionCode = 35", "vc35");
g = must(g, 'versionName = "36.10.0"', 'versionName = "36.11.0"', "vn35");
g = must(g, 'android:screenOrientation="portrait">', 'android:screenOrientation="portrait" android:windowSoftInputMode="adjustResize">', "adjRes");
const oldIns = `val insets = windowInsets.getInsets(` + NL + `                WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()` + NL + `            )` + NL + `            view.setPadding(insets.left, insets.top, insets.right, insets.bottom)`;
const newIns = `val sys = windowInsets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())` + NL + `            val ime = windowInsets.getInsets(WindowInsetsCompat.Type.ime())` + NL + `            val bot = if (ime.bottom > sys.bottom) ime.bottom else sys.bottom` + NL + `            view.setPadding(sys.left, sys.top, sys.right, bot)`;
g = must(g, oldIns, newIns, "imeIns");
write("gen-android-v36.mjs", g);
let js = read("/tmp/ruta-combined-check.js");
const kbHelpers = `const UNMGD_INP = ["pChatInp", "dChatInp", "pinInp", "admPwInp", "adName", "adPhone", "adVeh", "adPlt"];
function isTxtEl(el) {
if (!el || !el.tagName) return false;
const tg = el.tagName.toUpperCase();
if (tg === "TEXTAREA") return true;
if (tg !== "INPUT") return false;
const tp = String(el.type || "text").toLowerCase();
return ["button", "checkbox", "radio", "file", "hidden", "submit", "reset", "range", "color"].indexOf(tp) === -1;
}
function renderCore() {
const ae = document.activeElement, keep = (isTxtEl(ae) && ae.id) ? { id: ae.id, v: ae.value, s: ae.selectionStart, e: ae.selectionEnd } : null;
if (keep) syncDom();
renderCoreInner();
if (keep) {
const nx = document.getElementById(keep.id);
if (nx && nx !== document.activeElement) {
if (UNMGD_INP.indexOf(keep.id) !== -1 && !nx.value && keep.v) nx.value = keep.v;
try { nx.focus({ preventScroll: true }); } catch (e) { try { nx.focus(); } catch (e2) {} }
try { if (typeof keep.s === "number" && nx.setSelectionRange) { const ln = nx.value.length; nx.setSelectionRange(Math.min(keep.s, ln), Math.min(typeof keep.e === "number" ? keep.e : keep.s, ln)); } } catch (e) {}
}
}
}
function renderCoreInner() {`;
js = must(js, "function renderCore() {", kbHelpers, "wrapRC");
js = must(js, `if (wrap) wrap.innerHTML = V.renderSuggestItemsHtml(st.destHits, "pick-dest", "🏁", st.destLoading, st.destChipCol);`, `if (wrap) wrap.innerHTML = V.renderSuggestItemsHtml(st.destHits, "pick-dest", "🏁", st.destLoading, st.destChipCol); if (window.__rutaKbSync) window.__rutaKbSync("sug");`, "sugD");
js = must(js, `if (wrap) wrap.innerHTML = V.renderSuggestItemsHtml(st.origHits, "pick-orig", "📍", st.origLoading, st.origChipCol);`, `if (wrap) wrap.innerHTML = V.renderSuggestItemsHtml(st.origHits, "pick-orig", "📍", st.origLoading, st.origChipCol); if (window.__rutaKbSync) window.__rutaKbSync("sug");`, "sugO");
js = must(js, `else if (a === "orig-edit") { st.editingOrig = !st.editingOrig; render(); }`, `else if (a === "orig-edit") { st.editingOrig = !st.editingOrig; render(); if (st.editingOrig) setTimeout(() => { const el = document.getElementById("origInp"); if (el && el.focus) el.focus(); }, 30); }`, "origFoc");
js = must(js, `else if (a === "pick-orig") {`, `else if (a === "pick-orig") { if (isTxtEl(document.activeElement)) document.activeElement.blur();`, "blurO");
js = must(js, `else if (a === "pick-dest") {`, `else if (a === "pick-dest") { if (isTxtEl(document.activeElement)) document.activeElement.blur();`, "blurD");
const kbBoot = `(function () {
let maxH = window.innerHeight || 700, lastW = window.innerWidth || 390, fTs = 0, wasShrunk = false, bTm = null, mTm = null;
function syncMapSz() { if (mTm) clearTimeout(mTm); mTm = setTimeout(() => { try { if (map && map.invalidateSize) map.invalidateSize(); } catch (e) {} }, 160); }
function kbSync(tp) {
const vv = window.visualViewport, vw = window.innerWidth || 390, ih = window.innerHeight || 700, vh = vv ? vv.height : ih, vt = vv ? vv.offsetTop : 0;
if (Math.abs(vw - lastW) > 60) { lastW = vw; maxH = Math.max(ih, vh); wasShrunk = false; }
const ae = document.activeElement, act = isTxtEl(ae);
if (!act && vh > maxH - 40) maxH = Math.max(maxH, ih, vh);
if (vh > maxH) maxH = vh;
const shrunk = vh < maxH - 105;
if (shrunk) wasShrunk = true; else if (tp === "rsz" && wasShrunk) { wasShrunk = false; fTs = 0; }
const open = Boolean(act && (shrunk || Date.now() - fTs < 750 || tp === "inp" || tp === "foc"));
const pad = Math.max(0, Math.round(ih - vh - vt));
document.documentElement.style.setProperty("--kb-pad", pad + "px");
if (document.body && document.body.classList.contains("kb-open") !== open) { document.body.classList.toggle("kb-open", open); syncMapSz(); }
if (!act || !open) return;
const box = (ae.closest && ae.closest(".destBox")) || ae, r = box.getBoundingClientRect();
if (!r || (!r.height && !r.width)) return;
const isAddr = ae.id === "destInp" || ae.id === "origInp", minT = vt + 24;
const tgt = vt + (isAddr ? Math.min(64, Math.round(vh * 0.16)) : Math.min(82, Math.round(vh * 0.21)));
const maxB = vt + (isAddr ? Math.min(148, Math.round(vh * 0.38)) : (vh - Math.min(68, Math.round(vh * 0.18))));
const need = (tp === "foc" || tp === "rsz") ? (isAddr ? Math.abs(r.top - tgt) > 14 : (r.top < minT || r.bottom > maxB)) : (r.top < minT || r.bottom > maxB);
if (need) { const dy = Math.round(r.top - tgt); if (Math.abs(dy) > 4) { const se = document.scrollingElement || document.documentElement, b0 = se.scrollTop; window.scrollBy(0, dy); if (se.scrollTop === b0 && document.body) document.body.scrollTop += dy; } }
}
function kick(tp) { kbSync(tp); setTimeout(() => kbSync(tp), 75); setTimeout(() => kbSync(tp), 220); setTimeout(() => kbSync(tp), 420); }
document.addEventListener("focusin", (ev) => { if (!isTxtEl(ev.target)) return; if (bTm) { clearTimeout(bTm); bTm = null; } fTs = Date.now(); kick("foc"); }, true);
document.addEventListener("pointerup", (ev) => { if (!isTxtEl(ev.target)) return; fTs = Date.now(); setTimeout(() => kbSync("foc"), 85); setTimeout(() => kbSync("foc"), 250); }, true);
document.addEventListener("input", (ev) => { if (!isTxtEl(ev.target)) return; fTs = Date.now(); kbSync("inp"); }, true);
document.addEventListener("focusout", () => { if (bTm) clearTimeout(bTm); bTm = setTimeout(() => { bTm = null; if (!isTxtEl(document.activeElement)) { wasShrunk = false; fTs = 0; document.documentElement.style.setProperty("--kb-pad", "0px"); if (document.body && document.body.classList.contains("kb-open")) { document.body.classList.remove("kb-open"); syncMapSz(); } } }, 190); }, true);
window.addEventListener("resize", () => kbSync("rsz"));
if (window.visualViewport) window.visualViewport.addEventListener("resize", () => kbSync("rsz"));
window.__rutaKbSync = kbSync;
})();`;
js = must(js, 'window.addEventListener("load", () => {', kbBoot + NL + 'window.addEventListener("load", () => {', "kbBoot");
write("/tmp/ruta-combined-check.js", js);
let html = read("site/index.html");
html = must(html, 'user-scalable=no, viewport-fit=cover"', 'user-scalable=no, viewport-fit=cover, interactive-widget=resizes-content"', "vpRes");
const kbCss = ` html{overflow-x:hidden!important;overflow-y:auto!important;} body{overflow-x:clip!important;overflow-y:visible!important;} .textInput,.destInput,.miniInput{font-size:16px!important;min-width:0;} .textInput:focus,.miniInput:focus{border-color:#10b981!important;background:#ffffff!important;box-shadow:0 0 0 3px rgba(16,185,129,0.20);} .destBox:focus-within{border-color:#10b981!important;box-shadow:0 0 0 3px rgba(16,185,129,0.20),0 6px 18px rgba(15,23,42,0.07);} input,textarea{scroll-margin-top:56px;scroll-margin-bottom:190px;} body.kb-open .appPage{padding-bottom:calc(var(--kb-pad,0px) + 280px)!important;} body.kb-open .mapCard:not(.picking){height:92px!important;transition:none!important;} body.kb-open #apkPromoBanner{display:none!important;} body.kb-open .suggestList{max-height:190px!important;}`;
html = must(html, "</style>", kbCss + NL + "</style>", "kbCss");
const mk = `if (window.RutaNative) document.documentElement.classList.add("native-apk");`, mp = html.indexOf(mk), ce = html.indexOf(NL, mp), ct = html.slice(mp + mk.length, ce), ot = ct.replace("/", "");
html = html.slice(0, ce) + NL + "  " + ot + NL + js + NL + ct + NL + html.slice(html.indexOf("</body>"));
write("site/index.html", html);
console.log("v36-z4 keyboard visibility OK", html.length);
await import("./v36-z5.mjs");
