// ============================================================
//  Juego: "Atrapa las luciérnagas"
//  Personaliza los textos aquí abajo para la persona que lo recibe.
// ============================================================
const CONFIG = {
  textoInicio: "Toca para empezar",
  instrucciones: "Atrapa las luciérnagas para descubrir mensajes",
  // Un mensaje por luciérnaga (la cantidad de mensajes = cantidad de luciérnagas)
  mensajes: [
    "Tu sonrisa ilumina cualquier día ☀️",
    "Eres más bonita que estas flores 🌼",
    "Gracias por ser como eres 💛",
    "Contigo todo es más divertido ✨",
    "Tienes un corazón enorme 💫",
    "Nunca dejes de brillar 🌟",
    "Mereces todo lo bueno del mundo 🌻",
    "Me alegra mucho conocerte 😊",
  ],
  tituloFinal: "¡Las atrapaste todas! ✨",
  mensajeFinal:
    "Así como estas luciérnagas, tú haces brillar todo lo que te rodea. Que tengas un día precioso 💛",
  segundosTitulo: 7, // cuánto tiempo se ve el título antes de empezar a jugar

  // Nombre que forman las luciérnagas en el cielo al final (corto queda mejor)
  nombre: "wapa",

  // Luciérnaga dorada: aparece una vez, vuela más rápido y se escapa si no la atrapas
  mensajeDorado: "⭐ ¡Atrapaste la luciérnaga dorada! Eres única ⭐",
  doradaAparece: 3, // aparece después de atrapar esta cantidad de luciérnagas
  segundosDorada: 7, // tiempo que tarda en escaparse
};

const reducirMovimiento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const musica = document.querySelector("audio");
const titulo = document.querySelector(".titulo");
const capa = document.getElementById("capa-juego");

let atrapadas = 0;
let luciernagas = [];
let juegoActivo = false;
let doradaAtrapada = false;

// ---------- Utilidades ----------
const crear = (tag, clase, padre = capa) => {
  const el = document.createElement(tag);
  if (clase) el.className = clase;
  padre.appendChild(el);
  return el;
};
const azar = (min, max) => Math.random() * (max - min) + min;
// Vibración corta en móviles que la permiten (en el resto no hace nada)
const vibrar = (patron) => {
  if (navigator.userActivation?.hasBeenActive === false) return;
  navigator.vibrate?.(patron);
};

// ---------- Pantalla de inicio ----------
const inicio = crear("div", "inicio", document.body);
inicio.innerHTML = `
  <button class="inicio__boton" type="button">
    <span class="inicio__flor" aria-hidden="true">🌻</span>
    <span>${CONFIG.textoInicio}</span>
  </button>`;

inicio.querySelector("button").addEventListener("click", () => {
  inicio.classList.add("inicio--oculto");
  setTimeout(() => inicio.remove(), 800);

  // Las flores empiezan a crecer y suena la música
  document.body.classList.remove("container");
  musica.play().catch(() => {});

  titulo.classList.add("titulo--visible");
  setTimeout(() => {
    titulo.classList.add("titulo--fuera");
    setTimeout(empezarJuego, 1200);
  }, CONFIG.segundosTitulo * 1000);
});

// ---------- Controles (marcador y sonido) ----------
const marcador = crear("div", "marcador");
marcador.setAttribute("aria-live", "polite");

const botonSonido = crear("button", "boton-sonido", document.body);
botonSonido.type = "button";
botonSonido.setAttribute("aria-label", "Silenciar música");
botonSonido.textContent = "🔊";
botonSonido.addEventListener("click", () => {
  musica.muted = !musica.muted;
  botonSonido.textContent = musica.muted ? "🔇" : "🔊";
  botonSonido.setAttribute("aria-label", musica.muted ? "Activar música" : "Silenciar música");
});

const aviso = crear("div", "aviso");

function actualizarMarcador() {
  marcador.innerHTML = `<span class="marcador__icono">✨</span> ${atrapadas} / ${CONFIG.mensajes.length}${
    doradaAtrapada ? ' <span class="marcador__estrella" title="Luciérnaga dorada">⭐</span>' : ""
  }`;
}

function mostrarAviso(texto, duracion = 2600) {
  aviso.textContent = texto;
  aviso.classList.remove("aviso--visible");
  void aviso.offsetWidth; // reinicia la animación
  aviso.classList.add("aviso--visible");
  clearTimeout(mostrarAviso.t);
  mostrarAviso.t = setTimeout(() => aviso.classList.remove("aviso--visible"), duracion);
}

// ---------- Luciérnagas ----------
function crearLuciernaga(indice, dorada = false) {
  const el = crear("button", dorada ? "luciernaga luciernaga--dorada" : "luciernaga");
  el.type = "button";
  el.setAttribute("aria-label", dorada ? "Luciérnaga dorada" : `Luciérnaga ${indice + 1}`);
  el.style.animationDelay = `${azar(0, 2)}s`;

  const l = {
    el,
    dorada,
    x: azar(0.1, 0.9) * innerWidth,
    y: azar(0.08, 0.55) * innerHeight,
    vx: azar(-1, 1),
    vy: azar(-1, 1),
    velocidad: dorada ? 2.8 : 1.6,
    viva: true,
  };
  el.addEventListener("click", (e) => {
    e.stopPropagation();
    atrapar(l);
  });
  luciernagas.push(l);
  return l;
}

function soltarDorada() {
  if (!juegoActivo || atrapadas >= CONFIG.mensajes.length) return;
  const l = crearLuciernaga(0, true);
  mostrarAviso("✨ ¡Una luciérnaga dorada! Atrápala antes de que escape", 2600);
  setTimeout(() => {
    if (!l.viva) return;
    l.viva = false;
    l.el.disabled = true;
    l.el.classList.add("luciernaga--escapa");
    setTimeout(() => l.el.remove(), 900);
    if (juegoActivo) mostrarAviso("La luciérnaga dorada se escapó... 🌙", 2200);
  }, CONFIG.segundosDorada * 1000);
}

function moverLuciernagas() {
  for (const l of luciernagas) {
    if (!l.viva) continue;
    const maxV = reducirMovimiento ? 0.3 : l.velocidad;
    l.vx += azar(-0.15, 0.15);
    l.vy += azar(-0.15, 0.15);
    const v = Math.hypot(l.vx, l.vy);
    if (v > maxV) { l.vx = (l.vx / v) * maxV; l.vy = (l.vy / v) * maxV; }
    l.x += l.vx;
    l.y += l.vy;
    // rebota dentro de la zona del cielo
    const minX = 30, maxX = innerWidth - 30, minY = 70, maxY = innerHeight * 0.65;
    if (l.x < minX || l.x > maxX) { l.vx *= -1; l.x = Math.min(Math.max(l.x, minX), maxX); }
    if (l.y < minY || l.y > maxY) { l.vy *= -1; l.y = Math.min(Math.max(l.y, minY), maxY); }
    l.el.style.transform = `translate(${l.x}px, ${l.y}px)`;
  }
  if (juegoActivo) requestAnimationFrame(moverLuciernagas);
}

function atrapar(l) {
  if (!l.viva) return;
  l.viva = false;
  l.el.disabled = true;
  l.el.classList.add("luciernaga--atrapada");
  setTimeout(() => l.el.remove(), 500);

  if (l.dorada) {
    doradaAtrapada = true;
    chispas(l.x, l.y, 28, true);
    vibrar([40, 60, 40]);
    mostrarAviso(CONFIG.mensajeDorado, 3200);
  } else {
    chispas(l.x, l.y, 14);
    vibrar(35);
    mostrarAviso(CONFIG.mensajes[atrapadas]);
    atrapadas++;
    if (atrapadas === CONFIG.doradaAparece) setTimeout(soltarDorada, 2800);
  }
  actualizarMarcador();
  marcador.classList.remove("marcador--salto");
  void marcador.offsetWidth;
  marcador.classList.add("marcador--salto");

  if (atrapadas === CONFIG.mensajes.length) setTimeout(final, 2200);
}

// ---------- Efectos ----------
function chispas(x, y, cantidad = 8, doradas = false) {
  if (reducirMovimiento) cantidad = Math.min(cantidad, 4);
  for (let i = 0; i < cantidad; i++) {
    const c = crear("span", doradas ? "chispa chispa--dorada" : "chispa");
    const ang = (Math.PI * 2 * i) / cantidad + azar(-0.3, 0.3);
    const dist = azar(30, 80);
    c.style.left = `${x}px`;
    c.style.top = `${y}px`;
    c.style.setProperty("--dx", `${Math.cos(ang) * dist}px`);
    c.style.setProperty("--dy", `${Math.sin(ang) * dist}px`);
    c.addEventListener("animationend", () => c.remove());
  }
}

function lluviaDePetalos(cantidad = 45) {
  if (reducirMovimiento) cantidad = 12;
  for (let i = 0; i < cantidad; i++) {
    const p = crear("span", "petalo");
    p.style.left = `${azar(0, 100)}vw`;
    p.style.setProperty("--dur", `${azar(4, 8)}s`);
    p.style.setProperty("--delay", `${azar(0, 3)}s`);
    p.style.setProperty("--giro", `${azar(180, 720)}deg`);
    p.style.setProperty("--deriva", `${azar(-80, 80)}px`);
    p.style.setProperty("--tam", `${azar(10, 20)}px`);
    p.addEventListener("animationend", () => p.remove());
  }
}

// Tocar el cielo (fuera de una luciérnaga) deja un pequeño destello
document.addEventListener("pointerdown", (e) => {
  if (!juegoActivo || e.target.closest("button")) return;
  chispas(e.clientX, e.clientY, 6);
});

// ---------- Flujo del juego ----------
function empezarJuego() {
  titulo.style.display = "none";
  capa.querySelectorAll(".punto-nombre").forEach((p) => p.remove());
  document.body.classList.remove("fin-del-juego");
  atrapadas = 0;
  doradaAtrapada = false;
  luciernagas = [];
  juegoActivo = true;
  actualizarMarcador();
  marcador.classList.add("marcador--visible");
  mostrarAviso(CONFIG.instrucciones, 3500);

  CONFIG.mensajes.forEach((_, i) => setTimeout(() => juegoActivo && crearLuciernaga(i), 400 + i * 450));
  requestAnimationFrame(moverLuciernagas);
}

// Las luciérnagas se reúnen en el cielo formando el nombre.
// Dibuja el texto en un canvas invisible y coloca un punto de luz en cada píxel "encendido".
function formarNombre() {
  const texto = CONFIG.nombre.trim();
  if (!texto) return 0;

  const ancho = Math.floor(Math.min(innerWidth * 0.9, 900)); // entero: el canvas no admite decimales
  const tam = Math.min(ancho / (texto.length * 0.62), innerHeight * 0.17);
  const alto = Math.ceil(tam * 1.3);
  const lienzo = document.createElement("canvas");
  lienzo.width = ancho;
  lienzo.height = alto;
  const ctx = lienzo.getContext("2d");
  ctx.font = `900 ${tam}px Poppins, "Arial Black", Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(texto, ancho / 2, alto / 2);

  const datos = ctx.getImageData(0, 0, ancho, alto).data;
  const paso = Math.max(4, Math.round(tam / 16));
  const puntos = [];
  for (let y = 0; y < alto; y += paso) {
    for (let x = 0; x < ancho; x += paso) {
      if (datos[(y * ancho + x) * 4 + 3] > 128) puntos.push([x, y]);
    }
  }

  const izquierda = (innerWidth - ancho) / 2;
  const arriba = innerHeight * 0.05;
  for (const [x, y] of puntos) {
    const p = crear("span", "punto-nombre");
    // salen desde las flores (abajo, al centro) y vuelan a su lugar
    p.style.transform = `translate(${innerWidth / 2 + azar(-120, 120)}px, ${innerHeight * 0.75 + azar(-60, 60)}px) scale(0.3)`;
    p.style.transitionDelay = `${azar(0, reducirMovimiento ? 0 : 0.9)}s`;
    p.style.animationDelay = `${azar(0, 2)}s`;
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        p.style.transform = `translate(${izquierda + x}px, ${arriba + y}px)`;
      })
    );
  }
  return 2600; // ms hasta que el nombre está completo
}

function final() {
  juegoActivo = false;
  marcador.classList.remove("marcador--visible");
  aviso.classList.remove("aviso--visible");
  // si la dorada seguía volando, desaparece
  luciernagas.forEach((l) => { if (l.viva) { l.viva = false; l.el.remove(); } });

  const espera = formarNombre();
  vibrar([30, 50, 30, 50, 80]);
  setTimeout(mostrarTarjetaFinal, espera);
}

function mostrarTarjetaFinal() {
  document.body.classList.add("fin-del-juego"); // oculta la letra detrás de la tarjeta
  lluviaDePetalos();

  const tarjeta = crear("div", "final");
  tarjeta.setAttribute("role", "dialog");
  tarjeta.setAttribute("aria-label", CONFIG.tituloFinal);
  tarjeta.innerHTML = `
    <div class="final__tarjeta">
      <div class="final__flor" aria-hidden="true">🌻</div>
      <h2>${CONFIG.tituloFinal}</h2>
      <p>${CONFIG.mensajeFinal}</p>
      ${doradaAtrapada ? '<p class="final__extra">⭐ ¡Y también atrapaste la luciérnaga dorada! ⭐</p>' : ""}
      <button type="button" class="final__boton">Jugar otra vez</button>
    </div>`;
  const boton = tarjeta.querySelector("button");
  boton.addEventListener("click", () => {
    tarjeta.classList.add("final--oculto");
    setTimeout(() => { tarjeta.remove(); empezarJuego(); }, 500);
  });
  setTimeout(() => boton.focus(), 600);
}
