import fs from "node:fs";
const NL = `
`, read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8");
const must = (s, a, b, l) => { if (s.indexOf(a) === -1) throw new Error("Miss:" + l); return s.split(a).join(b); };
let g = read("gen-android-v36.mjs");
g = must(g, "versionCode = 28", "versionCode = 30", "vc30");
g = g.split('versionName = "36.5.0"').join('versionName = "36.8.1"').split('versionName = "36.7.0"').join('versionName = "36.8.1"');
if (g.indexOf('versionName = "36.8.1"') === -1) throw new Error("Miss:vn368");
g = must(g, '<string name="app_name">RUTA</string>', '<string name="app_name">Chofi</string>', "appName");
g = must(g, '"Alertas de Viaje RUTA"', '"Alertas de Viaje Chofi"', "chTi");
g = must(g, '"RUTA 24/7"', '"Chofi 24/7"', "bgCh");
g = must(g, '"RUTA activa en segundo plano"', '"Chofi activa en segundo plano"', "bgTi");
g = must(g, '"⚠️ Revisión de documentos RUTA"', '"⚠️ Revisión de documentos Chofi"', "rejTi");
g = g.split('optString("plates", "RUTA")').join('optString("plates", "CHOFI")');
write("gen-android-v36.mjs", g);
let js = read("/tmp/ruta-combined-check.js");
const chofiBoot = `window.CHOFI_LOGO_SVG='<svg viewBox="10 18 88 84" width="42" height="42" style="display:block;" aria-hidden="true"><rect x="14" y="24" width="80" height="72" rx="20" fill="#0F172A" /><path fill="#10B981" d="M28,66 L36,44 C37.2,40.4 40.6,38 44.4,38 L63.6,38 C67.4,38 70.8,40.4 72,44 L80,66 L80,78 C80,80.2 78.2,82 76,82 L71,82 C68.8,82 67,80.2 67,78 L67,73 L41,73 L41,78 C41,80.2 39.2,82 37,82 L32,82 C29.8,82 28,80.2 28,78 Z" /><circle cx="40" cy="57" r="4.2" fill="#0F172A" /><circle cx="68" cy="57" r="4.2" fill="#0F172A" /></svg>';
window.ChofiStats=(function(){
const openMap={},kOf=(id)=>"ruta_v36_tlog_"+id;
function rd(id){if(!id)return{e:{},bn:0,bm:0};try{const p=JSON.parse(localStorage.getItem(kOf(id))||"null");if(p&&p.e)return{e:p.e,bn:Number(p.bn||0),bm:Number(p.bm||0)};}catch(e){}return{e:{},bn:0,bm:0};}
function wr(id,st){if(!id)return;try{const ks=Object.keys(st.e||{});if(ks.length>420){ks.sort((a,b)=>(st.e[a][0]||0)-(st.e[b][0]||0));while(ks.length>360){const k=ks.shift(),v=st.e[k];if(v){st.bn=(st.bn||0)+1;st.bm=(st.bm||0)+Number(v[1]||0);}delete st.e[k];}}localStorage.setItem(kOf(id),JSON.stringify(st));}catch(e){}}
function normTs(t){const n=Number(t||0);if(!n)return Date.now();return n<1e11?n*1000:n;}
function ensureLeg(id,st){try{const tk=new Date().toISOString().slice(0,10),lk="leg_"+tk,lv=Number(JSON.parse(localStorage.getItem("ruta_v29_earn_"+id+"_"+tk)||"0")||0);if(lv>0&&!st.e[lk]){const nd=new Date(),t0=new Date(nd.getFullYear(),nd.getMonth(),nd.getDate()).getTime();let s=0;Object.keys(st.e).forEach((k)=>{const v=st.e[k];if(v&&v[0]>=t0)s+=Number(v[1]||0);});if(lv>s){st.e[lk]=[Date.now(),lv-s];wr(id,st);}}}catch(e){}}
function record(id,rid,ts,mxn){if(!id||!rid)return;const st=rd(id),m=Math.max(0,Math.round(Number(mxn||0)));if(st.e[rid])return;st.e[rid]=[normTs(ts),m];wr(id,st);}
function mergeHist(id,hist,bn,bm){if(!id)return;const st=rd(id);let ch=false;if(Array.isArray(hist))hist.forEach((it)=>{if(Array.isArray(it)&&it[0]&&!st.e[it[0]]){st.e[it[0]]=[normTs(it[1]),Math.max(0,Math.round(Number(it[2]||0)))];ch=true;}});if(Number(bn||0)>(st.bn||0)){st.bn=Number(bn);st.bm=Math.max(st.bm||0,Number(bm||0));ch=true;}if(ch)wr(id,st);}
function exportSnap(id){const st=rd(id);ensureLeg(id,st);const arr=Object.keys(st.e).map((k)=>[k,st.e[k][0],st.e[k][1]]).sort((a,b)=>a[1]-b[1]).slice(-220);return{tripHist:arr,tripBaseN:st.bn||0,tripBaseMxn:st.bm||0};}
function compute(id,dRec,rides){const st=rd(id);if(id)ensureLeg(id,st);const mp=Object.assign({},st.e);if(dRec&&Array.isArray(dRec.tripHist))dRec.tripHist.forEach((it)=>{if(Array.isArray(it)&&it[0]&&!mp[it[0]])mp[it[0]]=[normTs(it[1]),Math.max(0,Math.round(Number(it[2]||0)))];});if(rides&&id)Object.keys(rides).forEach((rk)=>{const r=rides[rk];if(r&&r.status==="completed"&&r.driverId===id&&!mp[r.id])mp[r.id]=[normTs(r.completedAt||r.updatedAt),Math.max(0,Math.round(Number(r.price||0)))];});const nw=new Date(),y=nw.getFullYear(),m=nw.getMonth(),d=nw.getDate(),tD=new Date(y,m,d).getTime(),tW=tD-6*86400000,tM=new Date(y,m,1).getTime(),tY=new Date(y,0,1).getTime();const bn=Math.max(st.bn||0,Number((dRec&&dRec.tripBaseN)||0)),bm=Math.max(st.bm||0,Number((dRec&&dRec.tripBaseMxn)||0));const o={day:{n:0,mxn:0},w7:{n:0,mxn:0},mon:{n:0,mxn:0},yr:{n:0,mxn:0},tot:{n:bn,mxn:bm}};Object.keys(mp).forEach((k)=>{const v=mp[k];if(!v)return;const ts=normTs(v[0]),am=Math.max(0,Math.round(Number(v[1]||0)));o.tot.n++;o.tot.mxn+=am;if(ts>=tY){o.yr.n++;o.yr.mxn+=am;}if(ts>=tM){o.mon.n++;o.mon.mxn+=am;}if(ts>=tW){o.w7.n++;o.w7.mxn+=am;}if(ts>=tD){o.day.n++;o.day.mxn+=am;}});return o;}
function fmt(x){return x.n+(x.n===1?" viaje":" viajes")+" · $"+x.mxn.toLocaleString("es-MX");}
function html(id,dRec,rides,dark){if(!id)return"";const op=Boolean(openMap[id]),c=compute(id,dRec,rides||window.__CHOFI_RIDES||{}),cl=dark?"drvDiscWrap dark":"drvDiscWrap";return'<div class="'+cl+'"><div class="drvDiscBar"><span class="drvDiscLbl">Actividad en perfil</span><button type="button" data-act="toggle-drv-stats" data-id="'+id+'" class="drvDiscBtn">'+(op?"ocultar ▴":"ver ▾")+'</button></div>'+(op?'<div class="drvDiscList"><div class="drvDiscRow"><span>Hoy</span><b>'+fmt(c.day)+'</b></div><div class="drvDiscRow"><span>Últ. 7 días</span><b>'+fmt(c.w7)+'</b></div><div class="drvDiscRow"><span>Este mes</span><b>'+fmt(c.mon)+'</b></div><div class="drvDiscRow"><span>Este año</span><b>'+fmt(c.yr)+'</b></div><div class="drvDiscRow"><span>Totales</span><b>'+fmt(c.tot)+'</b></div></div>':'')+'</div>';}
return{record,mergeHist,exportSnap,compute,html,toggle:(id)=>{if(id)openMap[id]=!openMap[id];},resetAll:()=>{Object.keys(openMap).forEach((k)=>{delete openMap[k];});}};
})();`;
const exEnd = js.indexOf('";') + 2;
js = js.slice(0, exEnd) + NL + chofiBoot + js.slice(exEnd);
write("/tmp/ruta-combined-check.js", js);
console.log("v36-u OK"); 
