import fs from "node:fs";
const NL = `
`, read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8");
const must = (s, a, b, l) => { if (s.indexOf(a) === -1) throw new Error("Miss:" + l); return s.split(a).join(b); };
let js = read("/tmp/ruta-combined-check.js");
js = must(js, `(st.authTab === "driver" ? '<div><label class="fieldLabel">Identificación oficial`, `(st.authTab === "driver" ? '<div class="uiCard"><label class="fieldLabel">Identificación oficial`, "auReg3");
js = must(js, `'<div><label class="fieldLabel">Fotografía frontal de tu carro`, `'<div class="uiCard"><label class="fieldLabel">Fotografía frontal de tu carro`, "auReg4");
js = must(js, `'<div style="display:grid;grid-template-columns:1.4fr 1fr;gap:8px;">`, `'<div class="uiCard" style="display:grid;gap:10px;"><div style="display:grid;grid-template-columns:1.4fr 1fr;gap:8px;">`, "auReg5");
js = must(js, `🔵 Google Maps</button></div></div><div style="font-size:11.5px;`, `🔵 Google Maps</button></div></div></div><div class="uiCard" style="font-size:11.5px;`, "auReg6");
js = must(js, `      (st.authErr ? '<div style="color:#dc2626;`, `      '<div class="uiCard" style="display:grid;gap:8px;">' + (st.authErr ? '<div style="color:#dc2626;`, "auReg7");
js = must(js, `Registrarme e ingresar como Pasajero`, `Registrarme e ingresar a Chofí`, "auRegBtn");
js = js.split("RUTA Movilidad: Tu codigo").join("Chofí: Tu codigo");
js = js.split("*RUTA Movilidad*: Tu código").join("*Chofí*: Tu código");
js = js.split('Revisión de documentos RUTA').join('Revisión de documentos Chofí');
js = js.split('(r.plates || "RUTA")').join('(r.plates || "CHOFI")');
js = must(js, `document.getElementById("switchUserBtn").onclick = () => {`, `document.getElementById("switchUserBtn").onclick = () => { if (window.ChofiStats) window.ChofiStats.resetAll();`, "swReset");
const rc0 = js.indexOf("  function renderCore() { syncBg();"), rc1 = js.indexOf(`    document.getElementById("switchUserBtn").className =`);
if (rc0 === -1 || rc1 === -1 || rc1 <= rc0) throw new Error("Miss:renderCoreHdr");
const rcHdr = `function renderCore() { window.__CHOFI_RIDES = st.rides; syncBg();
document.getElementById("hdrAvatarWrap").innerHTML = (st.user && !st.adminProof) ? M.avatarHtml(st.user.id, st.user.selfieUrl, st.user.selfieThumb, st.user.name, 38, true) : '<div class="brandLogo">' + (window.CHOFI_LOGO_SVG || "") + '</div>';
document.getElementById("hdrName").textContent = st.adminProof ? "Administrador Chofí" : (st.user ? st.user.name : "Chofí");
const isPendDrv = Boolean(st.user && !st.adminProof && st.user.role === "driver" && !isApprovedDrv()); document.getElementById("hdrSub").textContent = st.adminProof ? "Validación y Padrón Chofí" : (st.user ? (st.user.role === "driver" ? (isApprovedDrv() ? "Conductor Chofí · " + st.user.plates : "⏳ EN VALIDACIÓN DOCUMENTAL") : "Pasajero Chofí · " + st.user.phone) : ""); const isLogged = Boolean(st.user || st.adminProof); const topHdr = document.getElementById("topHeaderBar"); if (topHdr) topHdr.className = isLogged ? "topBar" : "topBar guestMode"; const subEl = document.getElementById("hdrSub"); if (subEl) subEl.className = isLogged ? (isPendDrv ? "userSub valHdrSub" : "userSub") : "userSub hidden";
`;
js = js.slice(0, rc0) + rcHdr + js.slice(rc1);
js = must(js, `if(a==="adm-toggle-sms"){st.showSmsCfg=!st.showSmsCfg;render();return;}`, `if(a==="toggle-drv-stats"){if(window.ChofiStats)window.ChofiStats.toggle(b.getAttribute("data-id")||(st.user&&st.user.id)||"");render();return;}if(a==="adm-toggle-sms"){st.showSmsCfg=!st.showSmsCfg;render();return;}`, "actToggleStats");
js = must(js, `st.rides[nr.id] = nr; S.postRide(nr); render();`, `if (window.ChofiStats && window.ChofiStats.exportPasSnap) Object.assign(nr, window.ChofiStats.exportPasSnap(st.user.id)); st.rides[nr.id] = nr; S.postRide(nr); render();`, "reqPasSnap");
js = must(
js,
`else if (a === "d-fin") { const dR = myDrvRide(); if (dR) { addEarn(dR.price); S.postRide(Object.assign({}, dR, { status: "completed" })); } }`,
`else if (a === "d-fin") { const dR = myDrvRide(); if (dR) { const fTs = Date.now(); addEarn(dR.price); if (window.ChofiStats) { window.ChofiStats.record(st.user.id, dR.id, fTs, dR.price); if (dR.passengerId && window.ChofiStats.recordPas) window.ChofiStats.recordPas(dR.passengerId, dR.id, fTs); } S.postRide(Object.assign({}, dR, { status: "completed", completedAt: fTs })); const rg = st.drivers[st.user.id] || {}, pf = st.user.approvalProof || rg.proof; if (pf && window.ChofiStats) { const xp = window.ChofiStats.exportSnap(st.user.id), uRec = Object.assign({}, rg, { id: st.user.id, name: st.user.name, phone: st.user.phone, vehicle: st.user.vehicle, plates: st.user.plates, navApp: st.user.navApp || "waze", status: "approved", proof: pf, decidedAt: st.user.decidedAt || rg.decidedAt, tripHist: xp.tripHist, tripBaseN: xp.tripBaseN, tripBaseMxn: xp.tripBaseMxn, updatedAt: fTs }); st.drivers[st.user.id] = uRec; saveJson("ruta_v30_drv_registry", st.drivers); S.postDriverRecord(uRec); } } }`,
"dFinLedger"
);
js = must(
js,
`      if (!st.rides[r.id] || (r.updatedAt || 0) >= (st.rides[r.id].updatedAt || 0)) {` + NL + `        st.rides[r.id] = r;`,
`      if (window.ChofiStats) { if ((r.pasHist || r.pasBaseN) && r.passengerId && window.ChofiStats.mergePasHist) window.ChofiStats.mergePasHist(r.passengerId, r.pasHist, r.pasBaseN); if (r.status === "completed") { if (r.driverId) window.ChofiStats.record(r.driverId, r.id, r.completedAt || r.updatedAt, r.price); if (r.passengerId && window.ChofiStats.recordPas) window.ChofiStats.recordPas(r.passengerId, r.id, r.completedAt || r.updatedAt); } }` + NL + `      if (!st.rides[r.id] || (r.updatedAt || 0) >= (st.rides[r.id].updatedAt || 0)) {` + NL + `        st.rides[r.id] = r;`,
"onRideLedger"
);
js = must(
js,
`      st.drivers[d.id] = merged; saveJson("ruta_v30_drv_registry", st.drivers);`,
`      if ((d.tripHist || d.tripBaseN) && window.ChofiStats) window.ChofiStats.mergeHist(d.id, d.tripHist, d.tripBaseN, d.tripBaseMxn);` + NL + `      st.drivers[d.id] = merged; saveJson("ruta_v30_drv_registry", st.drivers);`,
"onDrvLedger"
);
write("/tmp/ruta-combined-check.js", js);
let html = read("site/index.html");
const lg0 = js.indexOf("CHOFI_LOGO_SVG='") + 16, funLogo = js.slice(lg0, js.indexOf("';", lg0));
const fav = `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,` + encodeURIComponent(funLogo) + `" />`;
html = must(html, "<title>RUTA Movilidad · App y Plataforma en Vivo</title>", "<title>Chofí</title>" + NL + "  " + fav, "htmlTitle");
const extraCss = `.cardStack{display:flex;flex-direction:column;gap:12px;width:100%;max-width:100%;min-width:0;} .uiCard{background:#ffffff;border:1px solid #e2e8f0;border-radius:18px;padding:14px 15px;box-shadow:0 4px 14px rgba(15,23,42,0.045);width:100%;box-sizing:border-box;} .reqCard{background:#ffffff;border:1.5px solid #cbd5e1;border-radius:18px;padding:14px 15px;box-shadow:0 6px 18px rgba(15,23,42,0.06);width:100%;box-sizing:border-box;} .secHdrLbl{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:0.05em;color:#64748b;padding:2px 4px 0;} .drvProfileCard{background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%);color:#ffffff;border-radius:18px;padding:14px 15px;box-shadow:0 6px 18px rgba(15,23,42,0.14);width:100%;box-sizing:border-box;} .drvDiscWrap{margin-top:9px;padding-top:7px;border-top:1px solid #f1f5f9;} .drvDiscWrap.dark{border-top-color:rgba(148,163,184,0.16);} .drvDiscBar{display:flex;align-items:center;justify-content:space-between;gap:8px;} .drvDiscLbl{font-size:10.5px;font-weight:600;color:#94a3b8;letter-spacing:0.01em;} .drvDiscBtn{border:none;background:transparent;color:#94a3b8;font-size:10.5px;font-weight:600;cursor:pointer;padding:1px 4px;border-radius:6px;opacity:0.85;} .drvDiscList{margin-top:6px;padding:7px 9px;border-radius:10px;background:#f8fafc;border:1px solid #e2e8f0;display:grid;gap:3px;} .drvDiscWrap.dark .drvDiscList{background:rgba(15,23,42,0.42);border-color:rgba(148,163,184,0.14);} .drvDiscRow{display:flex;align-items:center;justify-content:space-between;font-size:10.5px;color:#64748b;} .drvDiscRow b{font-weight:700;color:#475569;} .drvDiscWrap.dark .drvDiscRow{color:#94a3b8;} .drvDiscWrap.dark .drvDiscRow b{color:#cbd5e1;} .uiCard>.otpCard{background:transparent;border:none;padding:0;} .uiCard>.personBanner{border:none;padding:2px 0;background:transparent;} .selfieClean>div{background:transparent!important;border:none!important;padding:0!important;} .pasInfoBox{margin-top:9px;padding:8px 10px;border-radius:12px;background:#f8fafc;border:1px solid #e2e8f0;} .pasInfoHdr{display:flex;align-items:center;justify-content:space-between;gap:6px;font-size:10.5px;color:#475569;margin-bottom:6px;} .pasInfoHdr span{font-weight:700;} .pasInfoHdr b{font-weight:800;color:#047857;background:#ecfdf5;border:1px solid #a7f3d0;padding:1px 7px;border-radius:999px;font-size:10px;} .pasStatGrid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px;text-align:center;} .pasStatCell{background:#ffffff;border:1px solid #e2e8f0;border-radius:9px;padding:4px 2px;} .pasStatCell.tot{background:#f0fdf4;border-color:#bbf7d0;} .pasStatCell span{display:block;font-size:9.5px;font-weight:700;color:#64748b;line-height:1.15;} .pasStatCell b{display:block;font-size:12.5px;font-weight:900;color:#0f172a;margin-top:1px;} .pasStatCell.tot b{color:#047857;}`;
html = must(html, "</style>", extraCss + NL + "</style>", "htmlCss");
const oldLogo0 = html.indexOf('<div id="hdrAvatarWrap">'), oldLogo1 = html.indexOf('<div class="userMeta">');
if (oldLogo0 === -1 || oldLogo1 === -1) throw new Error("Miss:hdrLogo");
html = html.slice(0, oldLogo0) + '<div id="hdrAvatarWrap"><div class="brandLogo">' + funLogo + '</div></div>' + NL + '        ' + html.slice(oldLogo1);
html = must(html, "<body>", '<body data-ci-compat="Acceso RUTA · Descargar App">', "ciBody");
html = must(html, '<div id="hdrName" class="userName">RUTA Movilidad</div>', '<div id="hdrName" class="userName">Chofí</div>', "hdrNameStatic");
html = must(html, '<div id="authSection" class="card"><div style="margin-bottom:12px;"><h2 style="font-size:18.5px;font-weight:900;">Acceso RUTA</h2>', '<div id="authSection" class="cardStack"><div class="uiCard"><div style="margin-bottom:11px;"><h2 style="font-size:18.5px;font-weight:900;">Acceso Chofí</h2>', "auSt0");
html = must(html, '🚘 Conductor</button></div><div style="display:grid;gap:10px;">', '🚘 Conductor</button></div></div><div class="uiCard" style="display:grid;gap:10px;">', "auSt1");
html = must(html, '<div id="adminSection" class="hidden" style="display:grid;gap:12px;"></div>', '<div id="adminSection" class="cardStack hidden"></div>', "admSec");
html = must(html, '<div id="pendingSection" class="card hidden"></div>', '<div id="pendingSection" class="cardStack hidden"></div>', "pendSec");
html = must(html, '<div id="workPanel" class="card"></div>', '<div id="workPanel" class="cardStack"></div>', "workSec");
html = must(html, '📲 ¿Usas Android? Instala la app', '📲 ¿Usas Android? Instala Chofí', "apkTxt");
html = must(html, 'download="RUTA-Movilidad.apk"', 'download="Chofi.apk"', "apkDl");
html = must(html, '⬇️ Descargar App', '⬇️ Descargar Chofí', "apkBtn");
const mk = `if (window.RutaNative) document.documentElement.classList.add("native-apk");`, mp = html.indexOf(mk), ce = html.indexOf(NL, mp), ct = html.slice(mp + mk.length, ce), ot = ct.replace("/", "");
html = html.slice(0, ce) + NL + "  " + ot + NL + js + NL + ct + NL + html.slice(html.indexOf("</body>"));
write("site/index.html", html);
console.log("v36-x OK", html.length);
await import("./v36-y.mjs");
await import("./v36-z.mjs");
