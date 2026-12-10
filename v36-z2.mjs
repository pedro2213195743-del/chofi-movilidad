import fs from "node:fs";
const NL = `
`, read = (p) => fs.readFileSync(p, "utf8"), write = (p, s) => fs.writeFileSync(p, s, "utf8");
const must = (s, a, b, l) => { if (s.indexOf(a) === -1) throw new Error("Miss:" + l); return s.split(a).join(b); };
const span = (s, a, b, to, l) => { const i = s.indexOf(a); if (i === -1 || s.lastIndexOf(a) !== i) throw new Error("Amb:" + l); const j = s.indexOf(b, i + a.length); if (j === -1) throw new Error("End:" + l); return s.slice(0, i) + to + s.slice(j + b.length); };
let g = read("gen-android-v36.mjs");
const vc0 = g.indexOf("versionCode = ");
g = g.slice(0, vc0) + "versionCode = 34" + g.slice(g.indexOf(NL, vc0));
const vn2 = g.indexOf('versionName = "');
g = g.slice(0, vn2) + 'versionName = "36.10.0"' + g.slice(g.indexOf('"', vn2 + 15) + 1);
write("gen-android-v36.mjs", g);
let js = read("/tmp/ruta-combined-check.js");
const tollEngine = `const MX_CASETAS = [
{ a: 18.9723, o: -98.2797, m: 57, n: "Caseta Atlixco", e: 0 },
{ a: 18.8576, o: -98.4872, m: 138, n: "Caseta Siglo XXI", e: 0 },
{ a: 19.0888, o: -98.2085, m: 82, n: "Viaducto Elevado Puebla", e: 1 },
{ a: 19.2863, o: -98.4452, m: 48, n: "Caseta San Martín", e: 0 },
{ a: 19.3081, o: -98.8705, m: 156, n: "Caseta San Marcos", e: 0 },
{ a: 19.0461, o: -98.0195, m: 84, n: "Caseta Amozoc", e: 0 },
{ a: 18.8601, o: -97.3995, m: 162, n: "Caseta Esperanza", e: 0 },
{ a: 18.8981, o: -97.0124, m: 38, n: "Caseta Fortín", e: 0 },
{ a: 18.8142, o: -96.5410, m: 129, n: "Caseta Cuitláhuac", e: 0 },
{ a: 19.0432, o: -96.1432, m: 121, n: "Caseta Paso del Toro", e: 0 },
{ a: 19.3360, o: -97.7680, m: 178, n: "Caseta Amozoc-Perote", e: 0 },
{ a: 19.5695, o: -97.2660, m: 169, n: "Caseta Perote", e: 0 },
{ a: 19.6225, o: -97.0245, m: 168, n: "Caseta Las Vigas", e: 0 },
{ a: 19.3990, o: -96.6575, m: 62, n: "Caseta Plan del Río", e: 0 },
{ a: 19.7760, o: -97.4560, m: 92, n: "Caseta Teziutlán", e: 0 },
{ a: 19.2255, o: -98.2345, m: 69, n: "Caseta Puebla-Tlaxcala", e: 0 },
{ a: 18.5240, o: -97.4390, m: 52, n: "Caseta Tehuacán", e: 0 },
{ a: 18.3080, o: -97.3190, m: 95, n: "Caseta Miahuatlán", e: 0 },
{ a: 17.7160, o: -97.3670, m: 89, n: "Caseta Coixtlahuaca", e: 0 },
{ a: 17.2460, o: -96.8980, m: 101, n: "Caseta Huitzo", e: 0 },
{ a: 19.5670, o: -98.5450, m: 165, n: "Arco Norte Calpulalpan", e: 0 },
{ a: 19.9560, o: -99.1880, m: 145, n: "Arco Norte Tula", e: 0 },
{ a: 19.2368, o: -99.1462, m: 140, n: "Caseta Tlalpan", e: 0 },
{ a: 18.7580, o: -99.2570, m: 95, n: "Caseta Alpuyeca", e: 0 },
{ a: 18.3380, o: -99.3220, m: 200, n: "Caseta Paso Morelos", e: 0 },
{ a: 17.5020, o: -99.4680, m: 182, n: "Caseta Palo Blanco", e: 0 },
{ a: 17.0550, o: -99.6990, m: 165, n: "Caseta Acapulco", e: 0 },
{ a: 19.7215, o: -99.2115, m: 108, n: "Caseta Tepotzotlán", e: 0 },
{ a: 20.3260, o: -99.9390, m: 108, n: "Caseta Palmillas", e: 0 },
{ a: 19.6710, o: -99.0145, m: 69, n: "Caseta Ojo de Agua", e: 0 },
{ a: 19.3490, o: -99.3135, m: 111, n: "Caseta México-Toluca", e: 0 },
{ a: 19.3375, o: -99.2395, m: 67, n: "Supervía Poniente", e: 1 },
{ a: 19.4710, o: -98.9810, m: 60, n: "Caseta Peñón-Texcoco", e: 0 },
{ a: 19.6195, o: -98.9735, m: 99, n: "Caseta Pirámides", e: 0 },
{ a: 19.2590, o: -98.8760, m: 78, n: "Caseta Chalco", e: 0 },
{ a: 20.5565, o: -100.5110, m: 102, n: "Caseta Querétaro-Celaya", e: 0 },
{ a: 20.5760, o: -101.0770, m: 102, n: "Caseta Salamanca", e: 0 },
{ a: 21.3390, o: -101.9690, m: 165, n: "Caseta León-Lagos", e: 0 },
{ a: 22.6460, o: -102.4190, m: 120, n: "Caseta Osiris Zacatecas", e: 0 },
{ a: 20.6420, o: -103.0450, m: 92, n: "Caseta Zapotlanejo", e: 0 },
{ a: 20.4360, o: -102.7850, m: 185, n: "Caseta Ocotlán", e: 0 },
{ a: 19.8980, o: -101.5890, m: 210, n: "Caseta Panindícuaro", e: 0 },
{ a: 19.8820, o: -100.8420, m: 182, n: "Caseta Zinapécuaro", e: 0 },
{ a: 20.7850, o: -103.7290, m: 198, n: "Caseta Arenal", e: 0 },
{ a: 20.3050, o: -103.5880, m: 112, n: "Caseta Acatlán", e: 0 },
{ a: 25.6420, o: -100.0680, m: 88, n: "Caseta Cadereyta", e: 0 },
{ a: 26.4760, o: -100.1650, m: 315, n: "Caseta Monterrey-Laredo", e: 0 },
{ a: 25.6350, o: -100.7850, m: 134, n: "Caseta Monterrey-Saltillo", e: 0 },
{ a: 25.4980, o: -103.6550, m: 145, n: "Caseta León Guzmán", e: 0 },
{ a: 32.5180, o: -117.1150, m: 50, n: "Caseta Playas Tijuana", e: 0 },
{ a: 32.2880, o: -117.0180, m: 50, n: "Caseta Rosarito", e: 0 },
{ a: 31.9050, o: -116.7250, m: 54, n: "Caseta Ensenada", e: 0 },
{ a: 28.8650, o: -106.1580, m: 92, n: "Caseta Sacramento", e: 0 },
{ a: 24.5880, o: -107.3880, m: 205, n: "Caseta Costa Rica", e: 0 },
{ a: 18.3520, o: -95.8180, m: 265, n: "Caseta Cosamaloapan", e: 0 },
{ a: 17.9620, o: -94.9250, m: 225, n: "Caseta Acayucan", e: 0 },
{ a: 16.7180, o: -92.9380, m: 88, n: "Caseta San Cristóbal", e: 0 },
{ a: 20.6920, o: -88.5450, m: 405, n: "Caseta Pisté", e: 0 },
{ a: 20.8920, o: -87.3180, m: 225, n: "Caseta Tintal Cancún", e: 0 }
];`;
js = must(js, "async function calcOsrm(a, b) {", tollEngine + NL + "async function calcOsrm(a, b) {", "addCasList");
write("/tmp/ruta-combined-check.js", js);
console.log("v36-z2 OK");
await import("./v36-z3.mjs");
