import fs from "node:fs";
const NL = `
`, read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8");
const must = (s, a, b, l) => { if (s.indexOf(a) === -1) throw new Error("Miss:" + l); return s.split(a).join(b); };
let js = read("/tmp/ruta-combined-check.js");
js = must(js, `'<div style="height:64px;display:flex;align-items:center;justify-content:center;font-size:24px;color:#64748b;">🪪</div>'`, `'<div style="height:90px;display:flex;align-items:center;justify-content:center;font-size:26px;color:#64748b;">' + (slot === "car" ? "🚘" : "🪪") + '</div>'`, "idBoxIcon");
js = must(js, `idBackUrl: rg.idBackUrl || rawDrv.idBackUrl`, `idBackUrl: rg.idBackUrl || rawDrv.idBackUrl, carFrontUrl: rg.carFrontUrl || rawDrv.carFrontUrl`, "savedDrvCar");
const oldSavedPend = `'<div style="display:grid;gap:12px;"><div class="personBanner" style="background:#fffbeb;border-color:#fde68a;padding:14px;">' +` + NL + `        M.avatarHtml(savedDrv.id, savedDrv.selfieUrl, savedDrv.selfieThumb, savedDrv.name, 54, true) +` + NL + `        '<div style="flex:1;min-width:0;"><div style="font-size:11px;font-weight:800;color:#b45309;text-transform:uppercase;">Solicitud en revisión ⏳</div><b style="font-size:15.5px;display:block;margin-top:2px;">' + esc(savedDrv.name) + '</b><span style="font-size:12px;color:#475569;">' + esc(savedDrv.vehicle) + ' (' + esc(savedDrv.plates) + ') · En espera del Administrador</span></div></div>' +`;
const newSavedPend = `'<div style="display:grid;gap:12px;"><div class="valAlertBanner" style="text-align:left;"><div style="display:flex;align-items:center;gap:11px;">' + M.avatarHtml(savedDrv.id, savedDrv.selfieUrl, savedDrv.selfieThumb, savedDrv.name, 54, true) + '<div style="flex:1;min-width:0;"><div class="valAlertBadge" style="margin-bottom:4px;"><span class="valLiveDot"></span>⏳ EN VALIDACIÓN</div><b style="font-size:16px;display:block;color:#0f172a;">' + esc(savedDrv.name) + '</b><span style="font-size:12px;font-weight:700;color:#451a03;">' + esc(savedDrv.vehicle) + ' (' + esc(savedDrv.plates) + ') · Revisión documental en proceso</span></div></div></div>' +`;
js = must(js, oldSavedPend, newSavedPend, "savedPendAlert");
const carRegBlk = `'<div><label class="fieldLabel">Fotografía frontal de tu carro (donde se vea la placa) *</label><div class="docGrid"><div class="docSlot exSlot"><div style="font-size:11.5px;font-weight:900;color:#0369a1;">📌 Ejemplo requerido</div><img src="' + esc(window.__RUTA_CAR_EX || "") + '" alt="Ejemplo auto con placa" class="docThumb carExImg" data-zoom="' + esc(window.__RUTA_CAR_EX || "") + '" data-ztitle="Ejemplo oficial: Frente del carro con placa visible" /><div style="font-size:10.5px;font-weight:700;color:#334155;line-height:1.25;">Frente completo y <b>placa legible</b> (toca para ampliar)</div></div>' + idBoxHtml("car", "Frente de tu carro + Placa *", st.draftCar) + '</div></div>'`;
js = must(js, `idBoxHtml("back", "Reverso (INE / Licencia)", st.draftBack) + '</div></div><div style="display:grid;`, `idBoxHtml("back", "Reverso (INE / Licencia)", st.draftBack) + '</div></div>' + ` + carRegBlk + ` + '<div style="display:grid;`, "carRegGrid");
js = must(js, `🛡️ El <b>Administrador</b> validará tu selfie e identificación por ambos lados antes de activar tu cuenta.`, `🛡️ El <b>Administrador</b> validará tu selfie, identificación oficial y fotografía frontal de tu carro con placa antes de activar tu cuenta.`, "drvNoticeTxt");
js = must(js, `draftFront: "", draftBack: "", uploadSlot: "front",`, `draftFront: "", draftBack: "", draftCar: "", uploadSlot: "front",`, "stDraftCar");
js = must(js, `st.draftSelfie = d.selfie || ""; st.draftFront = d.idFront || ""; st.draftBack = d.idBack || "";`, `const rg = st.drivers[u.id] || {}; st.draftSelfie = d.selfie || u.selfieThumb || rg.selfieThumb || ""; st.draftFront = d.idFront || u.idFrontUrl || rg.idFrontUrl || ""; st.draftBack = d.idBack || u.idBackUrl || rg.idBackUrl || ""; st.draftCar = d.carFront || u.carFrontUrl || rg.carFrontUrl || "";`, "hydrateCar");
js = must(js, `st.draftSelfie = st.draftFront = st.draftBack = "";`, `st.draftSelfie = st.draftFront = st.draftBack = st.draftCar = "";`, "resetCar");
const quickFnAndInput = `async function saveQuickCarPhoto(img) {
if (!st.user || !img) return;
st.regBusy = true; render();
const uid = st.user.id, prev = M.loadLocalDocs(uid), rg = st.drivers[uid] || {}, cUrl = await M.uploadMedia(img, uid + "_auto_placa");
M.saveLocalDocs(uid, Object.assign({}, prev, { carFront: img, carFrontUrl: cUrl, uploadedAt: Date.now() }));
const rec = Object.assign({}, rg, { id: uid, name: st.user.name, phone: st.user.phone, vehicle: st.user.vehicle, plates: st.user.plates, navApp: st.user.navApp || "waze", status: st.user.approvalStatus || rg.status || "pending", phoneVerified: true, selfieUrl: st.user.selfieUrl || rg.selfieUrl || prev.selfieUrl || "", selfieThumb: prev.selfieThumb || st.user.selfieThumb || rg.selfieThumb || "", idFrontUrl: st.user.idFrontUrl || rg.idFrontUrl || prev.idFrontUrl || "", idBackUrl: st.user.idBackUrl || rg.idBackUrl || prev.idBackUrl || "", carFrontUrl: cUrl, updatedAt: Date.now() });
st.drivers[uid] = rec; saveJson("ruta_v30_drv_registry", st.drivers);
st.user = Object.assign({}, st.user, { carFrontUrl: cUrl });
st.savedUsers = [st.user].concat((st.savedUsers || []).filter((x) => x.id !== uid)).slice(0, 8);
saveJson("ruta_v29_users", st.savedUsers); saveJson("ruta_v29_active_user", st.user);
await S.postDriverRecord(rec);
st.regBusy = false; render();
showToast("🚘", "Foto del vehículo enviada", "El Administrador ya puede validar tu auto y placa");
}
document.getElementById("hiddenIdInput").onchange = async (ev) => { const f = ev.target.files && ev.target.files[0]; if (f) { const d = await M.fileToDataUrl(f); if (st.uploadSlot === "quick-car") { ev.target.value = ""; await saveQuickCarPhoto(d); return; } if (st.uploadSlot === "front") st.draftFront = d; else if (st.uploadSlot === "car") st.draftCar = d; else st.draftBack = d; render(); } ev.target.value = ""; };`;
js = must(js, `document.getElementById("hiddenIdInput").onchange = async (ev) => { const f = ev.target.files && ev.target.files[0]; if (f) { const d = await M.fileToDataUrl(f); if (st.uploadSlot === "front") st.draftFront = d; else st.draftBack = d; render(); } ev.target.value = ""; };`, quickFnAndInput, "hidInpCar");
write("/tmp/ruta-combined-check.js", js);
console.log("v36-o OK", js.length);
