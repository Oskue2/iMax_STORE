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

// Videos de ganadores, en orden.
// Los espacios sin video muestran "Video próximamente".
const VIDEOS = [
  "Ganadores/Ganador1.mp4",
  "Ganadores/Ganador2.mp4",
  "Ganadores/Ganador3.mp4",
  "Ganadores/Ganador4.mp4",
  "Ganadores/Ganador5.mp4",
  "Ganadores/Ganador6.mp4",
  "Ganadores/Ganador7.mp4",
  "Ganadores/Ganador8.mp4",
];

// Próximo sorteo. Al terminar no empieza otro: se muestra el mensaje de cierre
// hasta que pongas una fecha y hora nuevas.
// fecha: año-mes-día, siempre con dos cifras en mes y día.
// hora: formato de 24 horas, hora de Colombia.
// cierre: mensaje que aparece una hora después del sorteo.
const PREMIO = {
  nombre: "Gana dinero de tres formas",
  fecha: "2026-12-31",
  hora: "13:00",
  cierre: "Último sorteo del año finalizado. ¡Pronto anunciaremos el próximo!",
};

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
  video.src = `${ruta}#t=0.1`; // en iPhone, muestra el primer cuadro en vez de un recuadro negro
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
espacios[3].classList.add("activo");

// ---------------------------------------------------------------
// Premio de hoy y cuenta regresiva
// ---------------------------------------------------------------
document.querySelector("#premio-nombre").textContent = PREMIO.nombre;

const COLOMBIA = -5 * 3600e3; // UTC-5 todo el año
const EN_VIVO = 3600e3; // durante una hora después de la hora se anuncia el sorteo
const SORTEO = Date.parse(`${PREMIO.fecha}T${PREMIO.hora}:00-05:00`);
const enColombia = (opciones) => new Intl.DateTimeFormat("es-CO", { ...opciones, timeZone: "America/Bogota" }).format(SORTEO || 0);
const horaTexto = enColombia({ hour: "numeric", minute: "2-digit" });
const fechaTexto = enColombia({ day: "numeric", month: "long" });
const diaColombia = (ms) => Math.floor((ms + COLOMBIA) / 864e5);
const conteo = document.querySelector("#conteo");
const conteoTexto = document.querySelector("#conteo-texto");
const unidades = {};
document.querySelectorAll("[data-unidad]").forEach((u) => { unidades[u.dataset.unidad] = u; });

function actualizarConteo() {
  const ahora = Date.now();
  const falta = SORTEO - ahora;
  const cerrado = !(falta > -EN_VIVO); // también si la fecha o la hora están mal escritas
  conteo.classList.toggle("cerrado", cerrado);
  conteo.classList.toggle("en-vivo", !cerrado && falta <= 0);
  if (cerrado) {
    conteoTexto.textContent = PREMIO.cierre;
    return;
  }
  if (falta <= 0) {
    conteoTexto.textContent = "¡Estamos sorteando! Entra al grupo";
    return;
  }
  const dias = diaColombia(SORTEO) - diaColombia(ahora);
  const dia = ["hoy", "mañana"][dias] || `el ${fechaTexto}`;
  conteoTexto.textContent = `Sorteo ${dia}, ${horaTexto}`;
  const segundos = Math.floor(falta / 1000);
  const dos = (n) => String(n).padStart(2, "0");
  unidades.h.textContent = dos(Math.floor(segundos / 3600));
  unidades.m.textContent = dos(Math.floor(segundos / 60) % 60);
  unidades.s.textContent = dos(segundos % 60);
}
actualizarConteo();
setInterval(actualizarConteo, 1000);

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

// Cuando para el segundo rodillo, los rodillos brillan y saltan chispas.
const cajaRodillos = document.querySelector(".rodillos");
const COLORES_CHISPA = ["#ffdf85", "#e2ab3f", "#fff6d8", "#c98a1c"];

function celebrar() {
  cajaRodillos.classList.remove("gana");
  cajaRodillos.getBoundingClientRect();
  cajaRodillos.classList.add("gana");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const caja = cajaRodillos.getBoundingClientRect();
  const x = caja.left + caja.width / 2;
  const y = caja.top + caja.height / 2;
  for (let i = 0; i < 48; i++) {
    const chispa = document.createElement("span");
    const tamano = 6 + Math.random() * 9;
    chispa.className = "chispa";
    Object.assign(chispa.style, {
      left: `${x - tamano / 2}px`,
      top: `${y - tamano / 2}px`,
      width: `${tamano}px`,
      height: `${tamano}px`,
      background: COLORES_CHISPA[i % COLORES_CHISPA.length],
      borderRadius: i % 3 ? "2px" : "50%",
    });
    document.body.append(chispa);

    const angulo = Math.random() * Math.PI * 2;
    const fuerza = 90 + Math.random() * 200;
    const dx = Math.cos(angulo) * fuerza;
    const dy = Math.sin(angulo) * fuerza - 60;
    const giro = Math.random() * 720 - 360;
    chispa.animate([
      { transform: "translate(0, 0) scale(0)", opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) rotate(${giro / 2}deg) scale(1)`, opacity: 1, offset: .45 },
      { transform: `translate(${dx * 1.15}px, ${dy + 150}px) rotate(${giro}deg) scale(.6)`, opacity: 0 },
    ], { duration: 1000 + Math.random() * 600, easing: "cubic-bezier(.15, .7, .3, 1)" })
      .finished.then(() => chispa.remove());
  }
}

rodillos[1].addEventListener("transitionend", (e) => {
  if (e.propertyName === "transform") celebrar();
});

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

// Los enlaces de grupo de WhatsApp no aceptan texto escrito de antemano.
// Por eso el mensaje se copia y se muestra en una ventana antes de salir.
const aviso = document.querySelector("#aviso");
const irGrupo = document.querySelector("#ir-grupo");

async function copiar(texto) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    // Navegadores internos, como los de Facebook e Instagram.
    const campo = document.createElement("textarea");
    campo.value = texto;
    campo.readOnly = true;
    campo.className = "oculto";
    document.body.append(campo);
    campo.select();
    let copiado = false;
    try { copiado = document.execCommand("copy"); } catch {}
    campo.remove();
    return copiado;
  }
}

document.querySelectorAll('a[href*="chat.whatsapp.com"]').forEach((enlace) => {
  if (enlace === irGrupo) return;
  enlace.addEventListener("click", async (e) => {
    if (!elegido) return;
    e.preventDefault();
    const mensaje = `Hola, quiero participar con el número ${elegido}`;
    const copiado = await copiar(mensaje);
    document.querySelector("#aviso-titulo").textContent = copiado ? "¡Mensaje copiado!" : "Este es tu mensaje";
    document.querySelector("#aviso-mensaje").textContent = mensaje;
    document.querySelector("#aviso-ayuda").textContent = copiado
      ? "Entra al grupo, mantén presionado el espacio para escribir, toca Pegar y envíalo."
      : "Entra al grupo, escríbelo tal como aparece aquí y envíalo.";
    if (!aviso.open) aviso.showModal();
  });
});

// Se cierra con la X, al tocar fuera o al salir hacia WhatsApp.
aviso.addEventListener("click", (e) => {
  if (e.target === aviso || e.target.closest(".aviso-cerrar, a")) aviso.close();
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
