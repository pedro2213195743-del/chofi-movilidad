import fs from "node:fs";
const NL = `
`, BT = "`", read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8"), rep = (s, a, b) => s.split(a).join(b);
const must = (s, a, b, l) => { if (s.indexOf(a) === -1) throw new Error("Miss:" + l); return s.split(a).join(b); };
let js = read("/tmp/ruta-combined-check.js");
const realDispatchFn = `const OTP_TOPIC = P + NT + "/ruta_puebla_v36_otp_9c4e2a";
async function sendViaCloudCfg(cfg, ph, code) {
const e164 = "+52" + ph, msg = "RUTA Movilidad: Tu codigo de verificacion es " + code + " (valido 5 min).";
if (cfg.mode === "textbee" && cfg.tbKey && cfg.tbDev) {
try { const u = P + ["api","textbee","dev"].join(".") + "/api/v1/gateway/devices/" + encodeURIComponent(cfg.tbDev.trim()) + "/send-sms";
const r = await fetchQuick(u, 7000, { method: "POST", headers: { "x-api-key": cfg.tbKey.trim(), "Content-Type": "application/json" }, body: JSON.stringify({ recipients: [e164], message: msg }) });
if (r && r.ok) return { ok: true, channel: "sms_carrier" }; } catch (e) {} }
if ((cfg.mode === "twilio" || cfg.mode === "twilio_wa") && cfg.twSid && cfg.twSecret && cfg.twService) {
try { const u = P + ["verify","twilio","com"].join(".") + "/v2/Services/" + encodeURIComponent(cfg.twService.trim()) + "/Verifications";
const ch = cfg.mode === "twilio_wa" ? "whatsapp" : "sms";
const r = await fetchQuick(u, 7000, { method: "POST", headers: { "Authorization": "Basic " + btoa(cfg.twSid.trim() + ":" + cfg.twSecret.trim()), "Content-Type": "application/x-www-form-urlencoded" }, body: "To=" + encodeURIComponent(e164) + "&Channel=" + ch });
if (r && r.ok) return { ok: true, channel: cfg.mode === "twilio_wa" ? "whatsapp_real" : "sms_carrier", twilioVerify: true }; } catch (e) {} }
if (cfg.mode === "webhook" && cfg.webhookUrl && cfg.webhookUrl.length > 8) {
try { const hdrs = { "Content-Type": "application/json" }; if (cfg.whToken) hdrs["Authorization"] = "Bearer " + cfg.whToken.trim();
const r = await fetchQuick(cfg.webhookUrl.trim(), 7000, { method: "POST", headers: hdrs, body: JSON.stringify({ phone: e164, phone10: ph, jid: "521" + ph + "@s.whatsapp.net", otp: code, message: "🔐 *RUTA Movilidad*: Tu código OTP es *" + code + "* (válido 5 min)." }) });
if (r && r.ok) return { ok: true, channel: "whatsapp_real" }; } catch (e) {} }
return null; }
async function requestRemoteRelayOtp(ph) {
const arr = new Uint32Array(2); crypto.getRandomValues(arr);
const reqId = "rq_" + arr[0].toString(36) + arr[1].toString(36), started = Date.now();
try { await fetch(OTP_TOPIC, { method: "POST", body: JSON.stringify({ kind: "otp_req", reqId: reqId, phone: ph, ts: started }) }); } catch (e) { return null; }
const brk = ` + BT + NL + BT + `;
for (let i = 0; i < 6; i++) {
await new Promise((r) => setTimeout(r, 1050));
try {
const r = await fetchQuick(OTP_TOPIC + "/json?poll=1&since=25s", 3000);
const txt = await r.text(), lines = txt.split(brk);
for (let k = lines.length - 1; k >= 0; k--) {
if (!lines[k]) continue;
const env = JSON.parse(lines[k]); if (!env || env.event !== "message" || !env.message) continue;
const m = JSON.parse(env.message);
if (m && m.kind === "otp_ack" && m.reqId === reqId) {
if (m.ok && m.otpHash) return { ok: true, channel: m.via === "whatsapp" ? "whatsapp_real" : "sms_carrier", remoteHash: m.otpHash };
return { ok: false, err: m.err || "Error en Central SMS." }; } } } catch (e) {} }
return null; }
async function dispatchOtpChallenge(ph, code) {
const cfg = loadSmsGatewayCfg();
const direct = await sendViaCloudCfg(cfg, ph, code);
if (direct && direct.ok) return direct;
try {
if (window.RutaNative && window.RutaNative.hasSmsPermission && window.RutaNative.sendDirectSimOtpHash) {
if (window.RutaNative.hasSmsPermission()) {
const simH = String(window.RutaNative.sendDirectSimOtpHash(ph) || "");
if (simH.length === 64) return { ok: true, channel: "sms_carrier", remoteHash: simH };
} else if (window.RutaNative.requestSmsPermission) {
window.RutaNative.requestSmsPermission();
return { ok: false, needSmsPerm: true, err: "📲 Acepta el permiso de SMS en Android y vuelve a tocar Enviar código OTP. (En Samsung/Android 15: si aparece gris, toca Ajustes de la app → ⋮ arriba a la derecha → Permitir ajustes restringidos → Permisos → SMS → Permitir)." };
} } } catch (e) {}
const relayed = await requestRemoteRelayOtp(ph);
if (relayed) return relayed;
return { ok: false, channel: "none" }; }`;
const oldS = js.indexOf("async function dispatchOtpChallenge("), oldC = js.indexOf("async function checkTwilioOtp(");
if (oldS === -1 || oldC === -1) throw new Error("Miss:disp");
js = js.slice(0, oldS) + realDispatchFn + NL + js.slice(oldC);
js = must(js, `if(cfg.mode!=="twilio"||!cfg.twSid`, `if((cfg.mode!=="twilio"&&cfg.mode!=="twilio_wa")||!cfg.twSid`, "twWa");
js = must(js, `window.RutaSync = { cleanMxPhone,`, `window.RutaSync = { OTP_TOPIC, sendViaCloudCfg, cleanMxPhone,`, "exp");
const newAdmBox = `(showSmsCfg ? '<div class="admSmsBox"><span class="fieldLabel">📲 Central Automática SMS / WhatsApp OTP</span>' + (window.RutaNative ? '<div style="background:#ecfdf5;border:1.5px solid #10b981;border-radius:11px;padding:9px 10px;font-size:12px;color:#065f46;"><b>📡 Central SMS SIM 24/7 en este Android:</b> ' + (window.RutaNative.isSmsRelayEnabled && window.RutaNative.isSmsRelayEnabled() ? '<span style="color:#047857;font-weight:900;">ACTIVA AUTOMÁTICAMENTE ✅</span>' : '<span style="color:#b45309;font-weight:800;">Falta permiso SMS</span>') + '<div style="display:flex;gap:6px;margin-top:7px;flex-wrap:wrap;"><button type="button" data-act="adm-toggle-sim-relay" class="btnPrimary" style="height:36px;font-size:12px;padding:0 12px;width:auto;">' + (window.RutaNative.isSmsRelayEnabled && window.RutaNative.isSmsRelayEnabled() ? '⏸️ Pausar Central SIM' : '📡 Permitir y Activar Central SMS') + '</button><button type="button" data-act="adm-open-app-settings" class="ghostBtn" style="font-size:11.5px;padding:6px 10px;">⚙️ Ajustes de la App</button></div></div>' : '') + '<select id="admSmsMode" class="textInput"><option value="sim_relay"'+(smsCfg.mode==="sim_relay"||smsCfg.mode==="device"?" selected":"")+'>📡 Central SMS Automática del APK (Chip SIM 24/7 · $0)</option><option value="textbee"'+(smsCfg.mode==="textbee"?" selected":"")+'>🐝 TextBee.dev API (SMS Real en la nube)</option><option value="webhook"'+(smsCfg.mode==="webhook"?" selected":"")+'>💬 WhatsApp Bot / Baileys Webhook (+521)</option><option value="twilio"'+(smsCfg.mode==="twilio"?" selected":"")+'>📲 Twilio Verify SMS (+52)</option><option value="twilio_wa"'+(smsCfg.mode==="twilio_wa"?" selected":"")+'>💚 Twilio Verify WhatsApp (+52)</option></select><input id="admTbDev" class="textInput" value="'+esc(smsCfg.tbDev||"")+'" placeholder="TextBee Device ID (opcional)" /><input id="admTbKey" class="textInput maskedSecret" value="'+esc(smsCfg.tbKey||"")+'" placeholder="TextBee API Key (opcional)" /><input id="admSmsUrl" class="textInput" value="'+esc(smsCfg.webhookUrl||"")+'" placeholder="URL Webhook WhatsApp (ej. tu-dominio.com/api/otp)" /><input id="admWhTok" class="textInput maskedSecret" value="'+esc(smsCfg.whToken||"")+'" placeholder="Token Webhook (opcional)" /><input id="admTwSid" class="textInput" value="'+esc(smsCfg.twSid||"")+'" placeholder="Twilio Account SID (opcional)" /><input id="admTwSec" class="textInput maskedSecret" value="'+esc(smsCfg.twSecret||"")+'" placeholder="Twilio Auth Key (opcional)" /><input id="admTwSrv" class="textInput" value="'+esc(smsCfg.twService||"")+'" placeholder="Twilio Verify Service SID (opcional)" /><button type="button" data-act="adm-save-sms" class="btnDark" style="height:40px;">💾 Guardar pasarela</button></div>' : '')`;
const abS = js.indexOf(`(showSmsCfg ? '<div class="admSmsBox">`), abE = js.indexOf(` + (showAdd ? '<div style="margin-top:12px;`, abS);
if (abS === -1 || abE === -1) throw new Error("Miss:ab");
js = js.slice(0, abS) + newAdmBox + js.slice(abE);
js = must(js, `(wa?'<a href="'+esc(wa)+'" target="_blank" rel="noreferrer" class="otpWa">💬 Respaldo WhatsApp (+52 '+esc(ph)+')</a>':'')`, `''`, "noWa");
js = must(js, `(st.otpMsg?'<div style="font-size:11.5px;`, `(st.otpNeedPermBtn?'<button type="button" data-act="adm-open-app-settings" class="ghostBtn" style="margin-top:6px;width:100%;border-color:#0f172a;font-weight:800;">⚙️ Abrir Ajustes de RUTA para permitir SMS</button>':'')+(st.otpMsg?'<div style="font-size:11.5px;`, "permBtn");
const newSend = `if(a==="adm-toggle-sim-relay"&&st.adminProof){try{if(window.RutaNative&&window.RutaNative.toggleSmsRelay){const on=window.RutaNative.toggleSmsRelay();render();showToast(on?"📡":"⏸️",on?"Central SMS SIM 24/7 activa":"Central SMS pausada",on?"Enviando SMS reales con tu chip":"Pausada");}}catch(e){}return;}
if(a==="adm-open-app-settings"){try{if(window.RutaNative&&window.RutaNative.openAppDetailsSettings)window.RutaNative.openAppDetailsSettings();}catch(e){}return;}
if(a==="adm-toggle-sms"){st.showSmsCfg=!st.showSmsCfg;render();return;}
if(a==="adm-save-sms"&&st.adminProof){const g=(id)=>(document.getElementById(id)||{}).value||"";const nc={mode:g("admSmsMode")||"sim_relay",tbDev:g("admTbDev").trim(),tbKey:g("admTbKey").trim(),webhookUrl:g("admSmsUrl").trim(),whToken:g("admWhTok").trim(),twSid:g("admTwSid").trim(),twSecret:g("admTwSec").trim(),twService:g("admTwSrv").trim()};S.saveSmsGatewayCfg(nc);try{if(window.RutaNative&&window.RutaNative.saveCloudGatewayJson)window.RutaNative.saveCloudGatewayJson(JSON.stringify(nc));}catch(e){}st.showSmsCfg=false;render();showToast("📲","Pasarela guardada","Actualizada");return;}
if(a==="otp-send"){const tPh=S.cleanMxPhone(b.getAttribute("data-ph")||st.draftPhone);if(!S.isValidMxMobile(tPh)){st.otpMsgOk=false;st.otpNeedPermBtn=false;st.otpMsg="Ingresa un número celular válido de 10 dígitos.";render();return;}if(Date.now()<(st.otpCooldownUntil||0))return;st.otpBusy=true;st.otpNeedPermBtn=false;st.otpMsg="Enviando SMS real a +52 "+tPh+"…";st.otpMsgOk=true;st.otpDeliveryNote="";render();const c6=S.genSixDigitOtp(),lH=await S.hashOtpCode(tPh,c6),dp=await S.dispatchOtpChallenge(tPh,c6);st.otpBusy=false;if(!dp||!dp.ok){st.otpSentAt=0;st.otpHash="";st.otpPlainHint="";st.otpMsgOk=false;st.otpNeedPermBtn=Boolean(dp&&dp.needSmsPerm);st.otpMsg=(dp&&dp.err)?dp.err:"📲 Para recibir el SMS real automáticamente, descarga e instala la nueva App Android con el botón «⬇️ Descargar App» de abajo y acepta el permiso de SMS al abrirla.";render();return;}st.otpTargetPhone=tPh;st.otpHash=dp.remoteHash||lH;st.otpPlainHint="";st.otpSentAt=Date.now();st.otpExpiresAt=Date.now()+300000;st.otpCooldownUntil=Date.now()+30000;st.otpAttempts=0;st.otpDraftCode="";st.otpMsg="";st.otpMsgOk=true;st.otpDeliveryNote=dp.channel==="whatsapp_real"?("💬 Código enviado a tu WhatsApp +52 "+tPh+"."):("📲 SMS real enviado a tu celular +52 "+tPh+". Revisa tu app de Mensajes SMS.");showToast(dp.channel==="whatsapp_real"?"💬":"📲",dp.channel==="whatsapp_real"?"Código enviado por WhatsApp":"SMS enviado a tu teléfono","Revisa los mensajes en +52 "+tPh);if(otpTm)clearInterval(otpTm);otpTm=setInterval(()=>{const r=Math.max(0,Math.ceil(((st.otpCooldownUntil||0)-Date.now())/1000)),sb=document.getElementById("otpSendBtn");if(sb){sb.disabled=r>0;sb.textContent=r>0?("Reenviar ("+r+"s)"):"🔄 Reenviar OTP";}if(r<=0){clearInterval(otpTm);otpTm=null;}},1000);render();setTimeout(()=>{const el=document.getElementById("otpCodeInp");if(el&&el.focus)el.focus();},40);return;}`;
const oaT = js.indexOf(`if(a==="adm-toggle-sms"){`), ovS = js.indexOf(`if(a==="otp-verify"){`, oaT);
if (oaT === -1 || ovS === -1) throw new Error("Miss:sendBlk");
js = js.slice(0, oaT) + newSend + NL + js.slice(ovS);
write("/tmp/ruta-combined-check.js", js);
let html = read("site/index.html");
const mk = `if (window.RutaNative) document.documentElement.classList.add("native-apk");`, mp = html.indexOf(mk), ce = html.indexOf(NL, mp), ct = html.slice(mp + mk.length, ce), ot = ct.replace("/", "");
html = html.slice(0, ce) + NL + "  " + ot + NL + js + NL + ct + NL + html.slice(html.indexOf("</body>"));
write("site/index.html", html);
console.log("v36-c OK", html.length);
