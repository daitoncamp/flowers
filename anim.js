// Muestra la letra de la canción sincronizada con la música.
// Las líneas y sus tiempos están en letra.js (se generan con sincronizar.html).
var audio = document.querySelector("audio");
var lyrics = document.querySelector("#lyrics");

var DURACION_MAXIMA = 7; // segundos que una línea sigue en pantalla si la siguiente tarda en llegar
var FUNDIDO = 0.4; // segundos que tarda una línea en aparecer

function updateLyrics() {
  if (typeof lyricsData === "undefined" || lyricsData.length === 0) return;
  var time = audio.currentTime;

  // la línea actual es la última cuyo tiempo ya pasó
  var indice = -1;
  for (var i = 0; i < lyricsData.length; i++) {
    if (lyricsData[i].time <= time) indice = i;
    else break;
  }

  var linea = lyricsData[indice];
  var siguiente = lyricsData[indice + 1];
  var fin = linea ? Math.min(linea.time + DURACION_MAXIMA, siguiente ? siguiente.time : Infinity) : 0;

  if (linea && time < fin) {
    if (lyrics.textContent !== linea.text) lyrics.textContent = linea.text;
    lyrics.style.opacity = Math.min(1, (time - linea.time) / FUNDIDO);
  } else {
    lyrics.style.opacity = 0;
  }
}

setInterval(updateLyrics, 100);
