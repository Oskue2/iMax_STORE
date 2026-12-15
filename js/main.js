// ---------------------------------------------------------------
// DATOS PARA COMPLETAR
// ---------------------------------------------------------------

// Pega el enlace de cada perfil. Mientras esté vacío, el botón
// aparece como "Próximamente" y no lleva a ningún lado.
const REDES = {
  facebook: "https://www.facebook.com/share/18yxAxh8RN/",
  instagram: "https://www.instagram.com/darwinguzman_1608",
  tiktok: "",
};

// Videos de ganadores, en orden. Ejemplo: "videos/ganador-1.mp4"
// Los espacios sin video muestran "Video próximamente".
const VIDEOS = [];

// ---------------------------------------------------------------

document.querySelectorAll("[data-red]").forEach((boton) => {
  const enlace = REDES[boton.dataset.red];
  if (!enlace) return;
  boton.href = enlace;
  boton.target = "_blank";
  boton.rel = "noopener";
  boton.querySelector("small").remove();
});

const espacios = document.querySelectorAll(".videos li");
VIDEOS.slice(0, espacios.length).forEach((ruta, i) => {
  const video = document.createElement("video");
  video.src = ruta;
  video.controls = true;
  video.playsInline = true;
  video.preload = "metadata";
  video.setAttribute("aria-label", `Video de ganador ${i + 1}`);
  espacios[i].replaceChildren(video);
});

// Al reproducir un video se pausan los demás.
document.querySelector(".videos").addEventListener("play", (e) => {
  document.querySelectorAll(".videos video").forEach((v) => {
    if (v !== e.target) v.pause();
  });
}, true);

// Ganadores: el panel señalado se ensancha.
espacios.forEach((panel) => {
  const activar = () => espacios.forEach((p) => p.classList.toggle("activo", p === panel));
  panel.addEventListener("pointerenter", activar);
  panel.addEventListener("focusin", activar);
});
espacios[2].classList.add("activo");

// ---------------------------------------------------------------
// Tablero de números
// ---------------------------------------------------------------
const tablero = document.querySelector(".tablero");
const casillas = [...tablero.querySelectorAll("input")];
const rodillos = [...document.querySelectorAll(".rodillos span")];
const estado = document.querySelector("#estado");
const VUELTAS = 6;
let elegido = null;

rodillos.forEach((r) => {
  r.innerHTML = "<i>0</i><i>1</i><i>2</i><i>3</i><i>4</i><i>5</i><i>6</i><i>7</i><i>8</i><i>9</i>".repeat(VUELTAS);
});

function girar(numero) {
  rodillos.forEach((r, i) => {
    const cifra = Number(numero[i]);
    // Vuelve a la primera vuelta sin animar y gira hasta la última.
    r.style.transition = "none";
    r.style.transform = `translateY(-${r.dataset.cifra || 0}em)`;
    r.getBoundingClientRect();
    r.style.transition = "";
    r.style.transform = `translateY(-${(VUELTAS - 1) * 10 + cifra}em)`;
    r.dataset.cifra = cifra;
  });
}

function onda(origen) {
  casillas.forEach((c, i) => {
    const distancia = Math.hypot((i % 10) - (origen % 10), Math.floor(i / 10) - Math.floor(origen / 10));
    const cara = c.nextElementSibling;
    cara.classList.remove("onda");
    cara.style.setProperty("--retraso", `${distancia * 45}ms`);
  });
  tablero.getBoundingClientRect();
  casillas.forEach((c, i) => i !== origen && c.nextElementSibling.classList.add("onda"));
}

function elegir(numero) {
  elegido = numero;
  girar(numero);
  onda(Number(numero));
  document.querySelectorAll("[data-texto-grupo]").forEach((t) => {
    t.textContent = `Ingresar con el ${numero}`;
  });
  estado.textContent = `Elegiste el ${numero}. Al entrar copiamos tu mensaje para que lo pegues en el grupo y lo pidas.`;
}

tablero.addEventListener("change", (e) => elegir(e.target.value));

document.querySelector("#azar").addEventListener("click", () => {
  const casilla = casillas[Math.floor(Math.random() * casillas.length)];
  casilla.checked = true;
  elegir(casilla.value);
});

tablero.addEventListener("pointermove", (e) => {
  const caja = tablero.getBoundingClientRect();
  tablero.style.setProperty("--x", `${e.clientX - caja.left}px`);
  tablero.style.setProperty("--y", `${e.clientY - caja.top}px`);
});

// Los enlaces de grupo de WhatsApp no aceptan texto escrito de antemano,
// por eso el mensaje se copia al portapapeles.
document.querySelectorAll('a[href*="chat.whatsapp.com"]').forEach((enlace) => {
  enlace.addEventListener("click", () => {
    if (!elegido) return;
    const mensaje = `Hola, quiero participar con el número ${elegido}`;
    const falla = () => { estado.textContent = `Escribe en el grupo: "${mensaje}".`; };
    if (!navigator.clipboard) return falla();
    navigator.clipboard.writeText(mensaje).then(() => {
      estado.textContent = `Mensaje copiado: "${mensaje}". Pégalo en el grupo.`;
    }, falla);
  });
});

// ---------------------------------------------------------------
// Modo claro y oscuro
// ---------------------------------------------------------------
const raiz = document.documentElement;
const botonTema = document.querySelector(".boton-tema");

function ponerTema(tema) {
  raiz.dataset.tema = tema;
  document.querySelector('meta[name="theme-color"]').content = tema === "claro" ? "#fffdf8" : "#000000";
  botonTema.setAttribute("aria-label", `Cambiar a modo ${tema === "claro" ? "oscuro" : "claro"}`);
}
ponerTema(raiz.dataset.tema === "claro" ? "claro" : "oscuro");

botonTema.addEventListener("click", () => {
  const tema = raiz.dataset.tema === "claro" ? "oscuro" : "claro";
  try { localStorage.setItem("tema", tema); } catch {}

  const sinAnimacion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!document.startViewTransition || sinAnimacion) return ponerTema(tema);

  const caja = botonTema.getBoundingClientRect();
  const x = caja.left + caja.width / 2;
  const y = caja.top + caja.height / 2;
  const radio = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(() => ponerTema(tema)).ready.then(() => {
    raiz.animate(
      { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${radio}px at ${x}px ${y}px)`] },
      { duration: 550, easing: "ease-out", pseudoElement: "::view-transition-new(root)" },
    );
  }).catch(() => {});
});

// En celular, el botón fijo aparece cuando el principal sale de pantalla.
const barra = document.querySelector(".barra-movil");
new IntersectionObserver(([entrada]) => {
  barra.classList.toggle("visible", !entrada.isIntersecting);
}).observe(document.querySelector(".portada .boton-grupo"));
