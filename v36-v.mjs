import fs from "node:fs";
const NL = `
`, read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8");
const must = (s, a, b, l) => { if (s.indexOf(a) === -1) throw new Error("Miss:" + l); return s.split(a).join(b); };
let js = read("/tmp/ruta-combined-check.js");
js = must(js, `'<div class="card"><div class="driverHero" style="margin-bottom:12px;"><div><div style="font-size:11px;font-weight:800;color:#94a3b8;text-transform:uppercase;">Panel Maestro de Validación</div>`, `'<div class="uiCard"><div class="driverHero" style="margin-bottom:12px;"><div><div style="font-size:11px;font-weight:800;color:#94a3b8;text-transform:uppercase;">Panel Maestro Chofi</div>`, "admTop");
js = must(js, `'</div>' +` + NL + `      (showSmsCfg ? '<div class="admSmsBox">`, `'</div></div>' +` + NL + `      (showSmsCfg ? '<div class="uiCard"><div class="admSmsBox" style="margin-top:0;background:transparent;border:none;padding:0;">`, "admSmsOpen");
js = must(js, `Guardar pasarela</button></div>' : '') + (showAdd ? '<div style="margin-top:12px;padding:12px;background:#f8fafc;border-radius:14px;border:1px solid #cbd5e1;display:grid;gap:8px;">`, `Guardar pasarela</button></div></div>' : '') + (showAdd ? '<div class="uiCard" style="display:grid;gap:8px;">`, "admAddOpen");
const admP0 = js.indexOf(`>✅ Guardar y Pre-Autorizar</button></div>' : '') +`), admP1 = js.indexOf("  window.RutaAdmin = { renderAdmin, renderPendingDriver };");
if (admP0 === -1 || admP1 === -1 || admP1 <= admP0) throw new Error("Miss:admCards");
const admCardsNew = `>✅ Guardar y Pre-Autorizar</button></div>' : '') +
'<div class="secHdrLbl">Solicitudes pendientes de validación (' + pend.length + ')</div>' +
(pend.length === 0 ? '<div class="uiCard" style="font-size:13px;color:#64748b;">No hay solicitudes pendientes por validar.</div>' : pend.map((d) =>
'<div class="reqCard"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
'<div style="display:flex;align-items:center;gap:9px;min-width:0;">' + M.avatarHtml(d.id, d.selfieUrl, d.selfieThumb, d.name, 46, true) + '<div style="min-width:0;"><b style="font-size:14px;display:block;">' + esc(d.name) + '</b><span style="font-size:12px;color:#334155;">' + esc(d.vehicle) + ' · Placas <b>' + esc(d.plates) + '</b></span></div></div>' +
'<a class="ghostBtn" style="text-decoration:none;padding:5px 9px;" href="tel:' + esc(d.phone) + '">📞 ' + esc(d.phone) + '</a></div>' +
docStripHtml(d) +
'<div class="navGrid"><button type="button" data-act="adm-rej" data-id="' + esc(d.id) + '" class="ghostBtn" style="color:#dc2626;background:#fef2f2;border-color:#fecaca;">✕ Rechazar</button><button type="button" data-act="adm-app" data-id="' + esc(d.id) + '" class="btnPrimary" style="height:40px;font-size:13.5px;">✅ Validar y Aprobar</button></div>' +
(window.ChofiStats ? window.ChofiStats.html(d.id, d, window.__CHOFI_RIDES, false) : '') + '</div>'
).join("")) +
(appr.length + rej.length > 0 ? '<div class="secHdrLbl">Padrón de conductores (' + appr.length + ' activos · ' + rej.length + ' suspendidos)</div>' + appr.concat(rej).map((d) =>
'<div class="uiCard"><div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">' +
'<div style="display:flex;align-items:center;gap:9px;min-width:0;">' + M.avatarHtml(d.id, d.selfieUrl, d.selfieThumb, d.name, 42, true) + '<div style="min-width:0;"><b style="font-size:13.5px;">' + (d.status === "approved" ? "✅ " : "🚫 ") + esc(d.name) + '</b><div style="font-size:12px;color:#64748b;">' + esc(d.vehicle) + ' (' + esc(d.plates) + ') · Tel. ' + esc(d.phone) + '</div></div></div>' +
'<div style="display:flex;gap:5px;"><button type="button" data-act="adm-docs" data-id="' + esc(d.id) + '" class="ghostBtn" style="padding:6px 8px;">🪪 Fotos</button>' +
(d.status === "approved" ? '<button type="button" data-act="adm-rej" data-id="' + esc(d.id) + '" class="ghostBtn" style="color:#dc2626;">Suspender</button>' : '<button type="button" data-act="adm-app" data-id="' + esc(d.id) + '" class="ghostBtn" style="color:#059669;">Aprobar</button>') +
'</div></div>' + (expandedId === d.id ? docStripHtml(d) : '') + (window.ChofiStats ? window.ChofiStats.html(d.id, d, window.__CHOFI_RIDES, false) : '') + '</div>'
).join("") : '');
}
function renderPendingDriver(el, user, drivers, busy) {
const rej = user.approvalStatus === "rejected", loc = M.loadLocalDocs(user.id), rg = (drivers && drivers[user.id]) || {};
const hasCar = Boolean(loc.carFront || user.carFrontUrl || rg.carFrontUrl), exImg = window.__RUTA_CAR_EX || "";
const uMerged = Object.assign({}, rg, user, { carFrontUrl: user.carFrontUrl || rg.carFrontUrl || "" });
el.innerHTML =
'<div class="uiCard" style="text-align:center;display:grid;gap:10px;"><div style="display:flex;flex-direction:column;align-items:center;gap:8px;">' + M.avatarHtml(user.id, user.selfieUrl, user.selfieThumb, user.name, 66, true) + '<h3 style="font-size:17px;font-weight:900;">' + esc(user.name) + '</h3>' +
'<div class="' + (rej ? "valAlertBanner rej" : "valAlertBanner") + '"><div class="valAlertBadge">' + (rej ? "🚫 CUENTA NO AUTORIZADA" : '<span class="valLiveDot"></span>⏳ CUENTA EN VALIDACIÓN') + '</div><div class="valAlertTitle">' + (rej ? "Registro rechazado o suspendido" : "Validación documental en proceso") + '</div><div class="valAlertSub">' + (rej ? "Actualiza tus fotografías abajo para solicitar una nueva revisión del Administrador." : "El Administrador de Chofi está revisando tus documentos y unidad. Podrás recibir viajes en cuanto tu cuenta sea aprobada.") + '</div></div></div>' +
(window.ChofiStats ? window.ChofiStats.html(user.id, uMerged, window.__CHOFI_RIDES, false) : '') + '</div>' +
(!hasCar ? '<div class="reqCard carReqBox"><div class="carReqTitle">🚘 Fotografía frontal de tu carro donde se vea la placa *</div><div class="carReqSub">Toma o sube una foto frontal donde se aprecie claramente la placa de tu vehículo, como en el ejemplo:</div><div class="docGrid" style="margin-top:8px;"><div class="docSlot exSlot"><div style="font-size:11px;font-weight:900;color:#0369a1;">📌 Ejemplo requerido</div><img src="' + esc(exImg) + '" alt="Ejemplo auto con placa" class="docThumb carExImg" data-zoom="' + esc(exImg) + '" data-ztitle="Ejemplo oficial: Frente del carro con placa visible" /><div style="font-size:10.5px;font-weight:700;color:#334155;line-height:1.25;">Frente y <b>placa legible</b> (toca para ampliar)</div></div><div class="docSlot" style="border-color:#d97706;background:#fffbeb;"><div style="font-size:11.5px;font-weight:800;color:#92400e;">Tu carro + Placa *</div><div style="height:90px;display:flex;align-items:center;justify-content:center;font-size:30px;">🚘</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:5px;"><button type="button" data-act="quick-car-cam" class="ghostBtn" style="padding:6px 4px;font-size:11px;background:#0f172a;color:#fff;border-color:#0f172a;"' + (busy ? ' disabled' : '') + '>' + (busy ? "Subiendo…" : "📷 Cámara") + '</button><button type="button" data-act="quick-car-up" class="ghostBtn" style="padding:6px 4px;font-size:11px;background:#fff;border-color:#d97706;color:#92400e;"' + (busy ? ' disabled' : '') + '>🖼️ Subir</button></div></div></div></div>' : '') +
'<div class="uiCard" style="text-align:left;font-size:12.5px;"><div style="margin-bottom:6px;"><b>Unidad:</b> ' + esc(user.vehicle) + ' · Placas <b>' + esc(user.plates) + '</b> · Tel. ' + esc(user.phone) + '</div>' + docStripHtml(uMerged) + '</div>' +
'<div class="uiCard"><div class="navGrid"><button type="button" data-act="edit-docs" class="ghostBtn">✏️ Actualizar fotos</button>' + (!rej ? '<button type="button" data-act="resend-drv" class="btnDark" style="height:40px;font-size:12.5px;">🔄 Reenviar solicitud</button>' : '<button type="button" data-act="edit-docs" class="btnPrimary" style="height:40px;font-size:12.5px;">Enviar de nuevo</button>') + '</div></div>';
}
`;
js = js.slice(0, admP0) + admCardsNew + js.slice(admP1);
js = must(js, '⚙️ Abrir Ajustes de RUTA para permitir SMS', '⚙️ Abrir Ajustes de Chofi para permitir SMS', "otpSetLbl");
js = must(js, '"Código OTP RUTA: "', '"Código OTP Chofi: "', "otpWaLbl");
js = must(js, `return bgTop + '<div style="display:grid;gap:10px;"><div style="display:flex;justify-content:space-between;align-items:center;">`, `return bgTop + '<div class="reqCard"><div style="display:flex;justify-content:space-between;align-items:center;">`, "pasAct0");
js = must(js, `esc(pR.pin) + '</div></div></div>' +`, `esc(pR.pin) + '</div></div></div></div><div class="uiCard">' +`, "pasAct1");
js = must(js, `nombre</span></div></div>') +`, `nombre</span></div></div>') + '</div>' +`, "pasAct2");
js = must(js, `(pR.status !== "searching" ? '<div style="display:flex;gap:6px;"><input id="pChatInp"`, `((pR.status !== "searching" || pR.status !== "started") ? '<div class="uiCard" style="display:grid;gap:8px;">' + (pR.status !== "searching" ? '<div style="display:flex;gap:6px;"><input id="pChatInp"`, "pasAct3");
js = must(js, `Cancelar solicitud</button>' : '') + '</div>';`, `Cancelar solicitud</button>' : '') + '</div>' : '');`, "pasAct4");
js = must(js, `return bgTop + '<div style="display:grid;gap:11px;">' +` + NL + `      '<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:9px 11px;">'`, `return bgTop + '<div class="uiCard">'`, "pasIdle0");
js = must(js, `      '<div>' +` + NL + `        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:5px;"><label class="fieldLabel" style="margin-bottom:0;">¿A dónde vamos?</label>`, `      '<div class="uiCard">' +` + NL + `        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:7px;"><label class="fieldLabel" style="margin-bottom:0;">¿A dónde vamos?</label>`, "pasIdle1");
js = must(js, `? '<div style="background:#f8fafc;border:1.5px solid #cbd5e1;border-radius:16px;padding:12px;display:grid;gap:10px;">'`, `? '<div class="reqCard" style="display:grid;gap:10px;">'`, "pasQuote0");
js = must(js, `Solicitar taxi · $`, `Solicitar Chofi · $`, "pasQuoteBtn");
js = must(js, `        : '') +` + NL + `    '</div>';`, `        : '');`, "pasIdleEnd");
write("/tmp/ruta-combined-check.js", js);
console.log("v36-v OK");
