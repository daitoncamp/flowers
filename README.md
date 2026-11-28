# 🌻 Flowers

Un detalle animado para dedicar a alguien especial: flores amarillas que crecen en una noche estrellada, con música y un pequeño juego de **atrapar luciérnagas** que revelan mensajes escondidos.

**👉 Ábrelo aquí: [daitoncamp.github.io/flowers](https://daitoncamp.github.io/flowers/)**

![Flores amarillas brillando en la noche](img/preview.jpg)

## Cómo se juega

1. Pulsa **"Haz click aquí"** y luego **"Toca para empezar"**: suena la música y las flores empiezan a crecer.
2. Cuando aparezcan las luciérnagas, **tócalas** para atraparlas. Cada una revela un mensaje.
3. Al atraparlas todas llega una sorpresa final 🌼

## Personalizarlo

Todos los textos del juego están al principio de [`js/juego.js`](js/juego.js), en el objeto `CONFIG`:

| Campo | Qué cambia |
|---|---|
| `mensajes` | Un mensaje por luciérnaga (la cantidad de mensajes es la cantidad de luciérnagas) |
| `tituloFinal` / `mensajeFinal` | La tarjeta que aparece al final |
| `textoInicio` / `instrucciones` | Los textos de la pantalla de inicio |

El saludo de la portada ("Hola wapa!") está en [`index.html`](index.html).

## Estructura

```
index.html      Portada con el saludo
flower.html     Escena de las flores
js/juego.js     Juego de las luciérnagas
anim.js         Letra de la canción sincronizada
css/            Estilos (main.css: flores, juego.css: juego, style.css: portada)
sound/          Canción
img/            Icono e imagen de vista previa
```

Es HTML, CSS y JavaScript puro: no necesita instalar nada. Para probarlo en tu equipo abre `index.html` con un servidor local (por ejemplo la extensión *Live Server* de VS Code).
