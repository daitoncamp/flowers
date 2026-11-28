// Herramienta para sincronizar la letra con la canción tocando al ritmo.
// Genera el contenido de letra.js listo para descargar.

const REACCION = 0.15; // segundos que se restan a cada toque (tiempo de reacción)

const $ = (id) => document.getElementById(id);
const cancion = $("cancion");
const pasos = [$("paso-1"), $("paso-2"), $("paso-3")];

let lineas = [];
let tiempos = [];
let modo = "editar"; // editar | marcar | probar

const formatear = (s) => {
  const m = Math.floor(s / 60);
  return `${m}:${(s - m * 60).toFixed(1).padStart(4, "0")}`;
};
const leerLineas = () => $("texto").value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
const mostrarPaso = (n) => pasos.forEach((p, i) => (p.hidden = i !== n - 1));

// ---------- Paso 1: pegar la letra ----------
// Si letra.js ya tiene líneas, se cargan para poder re-sincronizar
if (typeof lyricsData !== "undefined" && lyricsData.length) {
  $("texto").value = lyricsData.map((l) => l.text).join("\n");
}
function actualizarContador() {
  const n = leerLineas().length;
  $("contador").textContent = `${n} ${n === 1 ? "línea" : "líneas"}`;
  $("empezar").disabled = n === 0;
}
$("texto").addEventListener("input", actualizarContador);
actualizarContador();

$("empezar").addEventListener("click", () => {
  lineas = leerLineas();
  tiempos = [];
  modo = "marcar";
  mostrarPaso(2);
  actualizarMarcado();
  cancion.currentTime = 0;
  cancion.play();
  $("tap").focus();
});

// ---------- Paso 2: marcar tocando ----------
function actualizarMarcado() {
  const i = tiempos.length;
  $("siguiente").textContent = lineas[i] ?? "¡Listo! Pulsa Terminar";
  $("anterior").textContent = i > 0 ? `✓ ${lineas[i - 1]}  (${formatear(tiempos[i - 1])})` : " ";
  $("progreso").textContent = `${i} de ${lineas.length}`;
  $("tap").disabled = i >= lineas.length;
}

function marcar() {
  if (modo !== "marcar" || tiempos.length >= lineas.length) return;
  const ultimo = tiempos.length ? tiempos[tiempos.length - 1] : -0.1;
  // nunca antes que la línea anterior: la letra siempre va en orden
  const t = Math.max(ultimo + 0.1, cancion.currentTime - REACCION, 0);
  tiempos.push(Math.round(t * 10) / 10);
  $("tap").classList.add("tap--pulso");
  setTimeout(() => $("tap").classList.remove("tap--pulso"), 120);
  actualizarMarcado();
  if (tiempos.length === lineas.length) setTimeout(terminar, 600);
}

function deshacer() {
  if (modo !== "marcar" || !tiempos.length) return;
  const quitado = tiempos.pop();
  // vuelve 2 s antes de la línea que se quitó (sin pasar de la anterior) para marcarla de nuevo
  const anterior = tiempos.length ? tiempos[tiempos.length - 1] : 0;
  cancion.currentTime = Math.max(anterior + 0.1, quitado - 2, 0);
  if (cancion.paused) cancion.play();
  actualizarMarcado();
}

// Toques con ratón o dedo. Los "clics" generados por teclado (detail 0) se ignoran
// porque el teclado ya se maneja abajo; así la barra espaciadora no cuenta doble.
$("tap").addEventListener("click", (e) => { if (e.detail !== 0) marcar(); });
$("deshacer").addEventListener("click", (e) => { if (e.detail !== 0) { deshacer(); $("tap").focus(); } });
$("terminar").addEventListener("click", terminar);

document.addEventListener("keydown", (e) => {
  if (modo !== "marcar" || e.repeat) return;
  if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); marcar(); }
  if (e.code === "Backspace") { e.preventDefault(); deshacer(); }
});

cancion.addEventListener("timeupdate", () => {
  $("tiempo").textContent = formatear(cancion.currentTime);
});
cancion.addEventListener("ended", () => { if (modo === "marcar") terminar(); });

// ---------- Paso 3: revisar y guardar ----------
function terminar() {
  if (modo !== "marcar") return;
  modo = "editar";
  cancion.pause();
  // las líneas que no se marcaron se descartan
  lineas = lineas.slice(0, tiempos.length);
  mostrarPaso(3);
  generar();
}

function generar() {
  const filas = lineas.map((texto, i) => `  { text: ${JSON.stringify(texto)}, time: ${tiempos[i].toFixed(1)} },`);
  $("resultado").value =
    "// Letra de la canción sincronizada con la música.\n" +
    "// Generado con sincronizar.html. Para cambiarla, vuelve a abrir esa página.\n" +
    "var lyricsData = [\n" + filas.join("\n") + "\n];\n";
}

document.querySelectorAll("[data-ajuste]").forEach((b) =>
  b.addEventListener("click", () => {
    const d = Number(b.dataset.ajuste);
    tiempos = tiempos.map((t) => Math.max(0, Math.round((t + d) * 10) / 10));
    generar();
  })
);

let intervaloVista;
$("probar").addEventListener("click", () => {
  modo = "probar";
  cancion.currentTime = Math.max(0, (tiempos[0] ?? 0) - 3);
  cancion.play();
  clearInterval(intervaloVista);
  intervaloVista = setInterval(() => {
    const t = cancion.currentTime;
    let i = -1;
    while (i + 1 < tiempos.length && tiempos[i + 1] <= t) i++;
    const fin = i >= 0 ? Math.min(tiempos[i] + 7, tiempos[i + 1] ?? Infinity) : 0;
    $("vista").textContent = i >= 0 && t < fin ? lineas[i] : " ";
  }, 100);
});
$("pausar").addEventListener("click", () => cancion.pause());

$("descargar").addEventListener("click", () => {
  const blob = new Blob([$("resultado").value], { type: "text/javascript" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "letra.js";
  a.click();
  URL.revokeObjectURL(a.href);
});

$("copiar").addEventListener("click", async () => {
  await navigator.clipboard.writeText($("resultado").value);
  $("copiar").textContent = "¡Copiado!";
  setTimeout(() => ($("copiar").textContent = "Copiar"), 1500);
});

$("repetir").addEventListener("click", () => {
  cancion.pause();
  clearInterval(intervaloVista);
  modo = "editar";
  $("vista").textContent = " ";
  mostrarPaso(1);
});
