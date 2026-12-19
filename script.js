/* =====================================================================
   DATOS DE LA INVITACIÓN: este es el único bloque que necesitas cambiar.
   (El título y la imagen que muestra WhatsApp se cambian en index.html)
   ===================================================================== */
const INVITACION = {
  nombre: ["Mayeli"],            // un renglón por elemento; puede ser solo uno
  frase: "Con la bendición de Dios y de mis padres\nManuel y Eli",
  fecha: "2027-01-16",                       // año-mes-día; el día de la semana se calcula solo
  hora: "9:00 pm",

  // Para "mapa": abre el lugar en Google Maps, toca Compartir y pega aquí el enlace
  lugares: [
    {
      titulo: "Ceremonia",
      hora: "7:00 pm",
      lugar: "Parroquia San Jose",
      direccion: "Blvd. Agustín de Vildósola 194",
      mapa: "https://maps.app.goo.gl/XTS9GBE6h7X1VJfy5",
    },
    {
      titulo: "Recepción",
      hora: "9:00 pm",
      lugar: "Eventos la Palapa",
      direccion: "Av. Juan Romero Seccion 562, 83285",
      mapa: "https://maps.app.goo.gl/5nJ1simFf7djYtwQ7?g_st=aw",
    },
  ],

  // Enlace de un álbum compartido de Google Fotos (el QR se genera solo).
  // Deja el enlace vacío ("") para ocultar la sección
  album: {
    mensaje: "Comparte las fotos y videos que tomes en la fiesta",
    enlace: "https://www.example.com/album-de-fotos",
  },

  asistencia: {
    fechaLimite: "2027-01-16",
    maxPersonas: 10,                         // máximo por registro
    urlHoja: "https://script.google.com/macros/s/AKfycbyud93G-mOi9zu8rz8KS_eESLBSJLTqiwJtxKkRnVyaI5dwI855Y0E3rA1Bv_EAXlX37w/exec",  // URL de Apps Script que termina en /exec (ver LEEME.md)
  },

  musica: "assets/cancion.mp3",              // reemplaza el archivo conservando el nombre
};

/* =====================================================================
   A partir de aquí no necesitas cambiar nada
   ===================================================================== */
const $ = (selector, raiz = document) => raiz.querySelector(selector);
const $$ = (selector, raiz = document) => [...raiz.querySelectorAll(selector)];
const crear = (etiqueta, clase, texto) => {
  const nodo = document.createElement(etiqueta);
  if (clase) nodo.className = clase;
  if (texto) nodo.textContent = texto;
  return nodo;
};
const reducirMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Textos ---------- */
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const DIAS = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"];
const mayuscula = (texto) => texto[0].toUpperCase() + texto.slice(1);

function partesDeFecha(iso) {
  const [anio, mes, dia] = iso.split("-").map(Number);
  return { anio, dia, mes: MESES[mes - 1], diaSemana: DIAS[new Date(anio, mes - 1, dia).getDay()] };
}

function botonEnlace(texto, enlace, descripcion) {
  const boton = crear("a", "boton", texto);
  boton.href = enlace;
  boton.target = "_blank";
  boton.rel = "noopener";
  if (descripcion) boton.setAttribute("aria-label", descripcion);
  return boton;
}

function adorno(clase, forma) {
  const nodo = crear("i", `adorno ${clase}`);
  nodo.style.setProperty("--forma", `var(--${forma})`);
  nodo.setAttribute("aria-hidden", "true");
  return nodo;
}

function llenarTextos() {
  const { nombre, frase, fecha, hora, lugares, album, asistencia } = INVITACION;
  const f = partesDeFecha(fecha);
  const textos = {
    frase, hora, dia: f.dia, anio: f.anio,
    mes: mayuscula(f.mes), diaSemana: mayuscula(f.diaSemana),
    albumMensaje: album.mensaje,
  };
  $$("[data-texto]").forEach((nodo) => { nodo.textContent = textos[nodo.dataset.texto]; });

  $("#nombre").append(...nombre.map((parte) => crear("span", "", parte)));

  $("#lugares").append(...lugares.map((l) => {
    const bloque = crear("article", "lugar");
    bloque.append(
      crear("p", "lugar-hora", l.hora),
      crear("h2", "", l.titulo),
      crear("p", "lugar-nombre", l.lugar),
    );
    if (l.direccion) bloque.append(crear("p", "lugar-direccion", l.direccion));
    if (l.mapa) bloque.append(botonEnlace("Ver ubicación", l.mapa, `Ver ubicación: ${l.titulo}, ${l.lugar}`));
    return bloque;
  }));

  $("#album").hidden = !album.enlace;
  if (album.enlace) {
    $("#album-enlace").href = album.enlace;
    $("#qr").innerHTML = codigoQR(album.enlace);
  }

  const limite = partesDeFecha(asistencia.fechaLimite);
  $("#asistencia-texto").dataset.inicial = `Responde antes del ${limite.dia} de ${limite.mes}`;
}

function codigoQR(texto) {
  const qr = qrcode(0, "M");
  qr.addData(texto);
  qr.make();
  const n = qr.getModuleCount();
  let trazo = "";
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) trazo += `M${x} ${y}h1v1h-1z`;
  return `<svg viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="Código QR del álbum de fotos"><path fill="#3a0f1b" d="${trazo}"/></svg>`;
}

/* Si el nombre es largo, reduce la letra hasta que quepa en la pantalla */
function ajustarNombre() {
  const nombre = $("#nombre");
  nombre.style.fontSize = "";
  const ancho = nombre.clientWidth;
  const mayor = Math.max(...$$("span", nombre).map((s) => s.offsetWidth * 0.95));
  if (mayor > ancho) nombre.style.fontSize = `${parseFloat(getComputedStyle(nombre).fontSize) * (ancho / mayor)}px`;
}

/* ---------- Franjas de azulejos ---------- */
const POR_HOJA = 7; // azulejos distintos en cada hoja
const franjas = $$(".franja").map((nodo) => ({ nodo, lamina: $("i", nodo), visible: false }));

function ajustarFranjas() {
  franjas.forEach(({ nodo }) => {
    const vertical = nodo.classList.contains("franja-v");
    const { width, height } = nodo.getBoundingClientRect();
    if (!width || !height) return;
    const [largo, grueso] = vertical ? [height, width] : [width, height];
    const lado = largo / Math.max(1, Math.round(largo / grueso));
    const inicio = -lado * Number(getComputedStyle(nodo).getPropertyValue("--inicio") || 0);
    const tamano = vertical ? `100% ${lado * POR_HOJA}px` : `${lado * POR_HOJA}px 100%`;
    const posicion = vertical ? `0 ${inicio}px` : `${inicio}px 0`;
    nodo.style.webkitMaskSize = nodo.style.maskSize = tamano;
    nodo.style.webkitMaskPosition = nodo.style.maskPosition = posicion;
  });
}

/* El brillo metálico se desplaza al hacer scroll, como una lámina que cambia con la luz */
let brilloPendiente = false;
function moverBrillo() {
  brilloPendiente = false;
  franjas.forEach(({ nodo, lamina, visible }) => {
    if (!visible) return;
    const recorrido = nodo.getBoundingClientRect().top / innerHeight;
    const limite = nodo.offsetHeight * 0.55;
    lamina.style.transform = `translate3d(0, ${Math.max(-limite, Math.min(limite, recorrido * 190))}px, 0)`;
  });
}

function iniciarFranjas() {
  new ResizeObserver(ajustarFranjas).observe($("#invitacion"));
  ajustarFranjas();
  if (reducirMovimiento) return;
  const observador = new IntersectionObserver((entradas) => entradas.forEach((e) => {
    franjas.find((f) => f.nodo === e.target).visible = e.isIntersecting;
  }));
  franjas.forEach((f) => observador.observe(f.nodo));
  addEventListener("scroll", () => {
    if (!brilloPendiente) { brilloPendiente = true; requestAnimationFrame(moverBrillo); }
  }, { passive: true });
}

/* ---------- Sobre ---------- */
/* Dibuja las cuatro solapas a la medida de la pantalla, con orilla ondulada */
function dibujarSobre() {
  const W = innerWidth, H = $("#sobre").clientHeight, cx = W / 2, cy = H / 2;
  const papel = (id) => `<defs><pattern id="${id}" width="240" height="240" patternUnits="userSpaceOnUse"><image href="assets/papel.webp" width="240" height="240"/></pattern></defs>`;

  // Orilla de A a B hecha de ondas; "giro" decide hacia qué lado salen
  const ondas = (ax, ay, bx, by, giro, paso) => {
    const n = Math.max(6, Math.round(Math.hypot(bx - ax, by - ay) / paso));
    const r = (Math.hypot(bx - ax, by - ay) / n / 2) * 1.04;
    let d = "";
    for (let i = 1; i <= n; i++) d += `A${r} ${r} 0 0 ${giro} ${ax + ((bx - ax) * i) / n} ${ay + ((by - ay) * i) / n}`;
    return d;
  };

  // Guía de hojas, flores y puntos paralela a la orilla
  const guia = (ax, ay, bx, by, lado) => {
    const largo = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / largo, uy = (by - ay) / largo;
    const nx = -uy * lado, ny = ux * lado, angulo = (Math.atan2(uy, ux) * 180) / Math.PI;
    const hoja = (l, w) => `M0 0Q${l / 2} ${-w} ${l} 0Q${l / 2} ${w} 0 0Z`;
    const rama = `<path d="${hoja(25, 8)}" transform="translate(-3 0)"/><path d="${hoja(17, 6.5)}" transform="translate(-7 2) rotate(52)"/><path d="${hoja(17, 6.5)}" transform="translate(-7 -2) rotate(-52)"/><circle cx="-12" r="2"/>`;
    const flor = [0, 60, 120, 180, 240, 300].map((a) => `<path d="${hoja(12, 6)}" transform="rotate(${a}) translate(3 0)"/>`).join("") + `<circle r="2"/>`;
    const fin = largo - 78;
    const n = Math.max(2, Math.floor(fin / 50));
    let s = "";
    for (let i = 0; i < n; i++) {
      const t = 14 + ((fin - 14) * (i + 0.5)) / n;
      s += `<g transform="translate(${ax + ux * t + nx * 23} ${ay + uy * t + ny * 23}) rotate(${angulo})">${i % 2 ? flor : rama}</g>`;
    }
    for (let t = 4; t < largo - 20; t += 9) s += `<circle cx="${ax + ux * t + nx * 4}" cy="${ay + uy * t + ny * 4}" r="1.15" opacity=".75"/>`;
    return s;
  };

  const lienzo = (contenido) => `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${contenido}</svg>`;
  const adornada = (id, trazo, adornos) => lienzo(`${papel(id)}<path d="${trazo}" fill="url(#${id})"/><path d="${trazo}" fill="#fff8f5" opacity=".34"/><g fill="#b76e79">${adornos}</g>`);
  const lisa = (id, trazo) => lienzo(`${papel(id)}<path d="${trazo}" fill="url(#${id})"/><path d="${trazo}" fill="#b76e79" opacity=".09"/>`);
  const punta = 16; // las puntas se enciman bajo el sello

  $(".solapa-izq").innerHTML = lisa("p1", `M-2 -2L${cx + 2} ${cy}L-2 ${H + 2}Z`);
  $(".solapa-der").innerHTML = lisa("p2", `M${W + 2} -2L${cx - 2} ${cy}L${W + 2} ${H + 2}Z`);
  $(".solapa-aba").innerHTML = adornada("p3",
    `M0 ${H}${ondas(0, H, cx, cy - punta, 1, 20)}${ondas(cx, cy - punta, W, H, 1, 20)}L${W} ${H + 40}L0 ${H + 40}Z`,
    guia(0, H, cx, cy - punta, 1) + guia(W, H, cx, cy - punta, -1));
  $(".solapa-arr").innerHTML = adornada("p4",
    `M0 0${ondas(0, 0, cx, cy + punta, 0, 20)}${ondas(cx, cy + punta, W, 0, 0, 20)}Z`,
    guia(0, 0, cx, cy + punta, -1) + guia(W, 0, cx, cy + punta, 1));
}

function iniciarSobre() {
  const sobre = $("#sobre");
  dibujarSobre();
  addEventListener("resize", dibujarSobre);
  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  scrollTo(0, 0);

  sobre.addEventListener("click", () => {
    if (sobre.classList.contains("abriendo")) return;
    musica.reproducir(); // los navegadores solo permiten audio después de un toque
    sobre.classList.add("abriendo");
    setTimeout(() => {
      removeEventListener("resize", dibujarSobre);
      document.body.classList.remove("cerrada");
      sobre.remove();
    }, reducirMovimiento ? 420 : 1850);
  });
}

/* ---------- Música ---------- */
const musica = (() => {
  const audio = $("#audio"), boton = $("#musica");
  let seguirAlVolver = false;

  const reproducir = () => {
    if (!audio.src) audio.src = INVITACION.musica;
    boton.hidden = false;
    audio.play().catch(() => {}); // si falla, el botón queda en "Reproducir música"
  };
  const pintar = () => {
    boton.classList.toggle("sonando", !audio.paused);
    boton.setAttribute("aria-label", audio.paused ? "Reproducir música" : "Pausar música");
  };
  ["play", "pause"].forEach((evento) => audio.addEventListener(evento, pintar));
  audio.addEventListener("error", () => { boton.hidden = true; });
  boton.addEventListener("click", () => (audio.paused ? reproducir() : audio.pause()));

  // Se detiene al cambiar de app y continúa al regresar
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { seguirAlVolver = !audio.paused; audio.pause(); }
    else if (seguirAlVolver) reproducir();
  });
  return { reproducir };
})();

/* ---------- Asistencia ---------- */
const memoria = {
  leer() { try { return JSON.parse(localStorage.getItem("asistencia-xv")) || {}; } catch { return {}; } },
  guardar(datos) { try { localStorage.setItem("asistencia-xv", JSON.stringify(datos)); } catch { /* modo privado */ } },
};
const nuevoId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`);

function iniciarAsistencia() {
  const { urlHoja, maxPersonas } = INVITACION.asistencia;
  const hoja = $("#hoja"), formulario = $("#formulario"), gracias = $("#gracias");
  const abrir = $("#abrir-formulario"), enviar = $("#enviar"), errorEnvio = $("#error-envio");
  const campoNombre = $("#campo-nombre"), errorNombre = $("#error-nombre");
  const cuenta = { adultos: 1, menores: 0 };
  let registro = memoria.leer();
  // El mismo id permite corregir la respuesta sin duplicar renglones en la hoja
  const id = registro.id || nuevoId();

  const pintarContadores = () => {
    const lleno = cuenta.adultos + cuenta.menores >= maxPersonas;
    $$("[data-contador]").forEach((nodo) => {
      const tipo = nodo.dataset.contador;
      $("output", nodo).textContent = cuenta[tipo];
      $('[data-paso="-1"]', nodo).disabled = cuenta[tipo] <= Number(nodo.dataset.min);
      $('[data-paso="1"]', nodo).disabled = lleno;
    });
    $("#nota-maximo").textContent = `Puedes registrar hasta ${maxPersonas} personas.`;
    $("#nota-maximo").hidden = !lleno;
  };

  const resumen = (r) => {
    const total = r.adultos + r.menores;
    return r.asiste === "si"
      ? `${total} ${total === 1 ? "lugar" : "lugares"} a nombre de ${r.nombre}`
      : `${r.nombre}, registramos que no podrás acompañarnos`;
  };

  const pintarSeccion = () => {
    const texto = $("#asistencia-texto");
    texto.textContent = registro.nombre ? resumen(registro) : texto.dataset.inicial;
    $(".asistencia h2").textContent = registro.nombre ? "Respuesta registrada" : "Confirma tu asistencia";
    abrir.textContent = registro.nombre ? "Cambiar mi respuesta" : "Confirmar asistencia";
  };

  const pintarAsiste = () => { $("#contadores").hidden = formulario.elements.asiste.value === "no"; };
  const marcarNombre = (falta) => {
    errorNombre.hidden = !falta;
    campoNombre.setAttribute("aria-invalid", String(falta));
  };

  abrir.addEventListener("click", () => {
    if (registro.nombre) {
      campoNombre.value = registro.nombre;
      $("#campo-telefono").value = registro.telefono || "";
      formulario.elements.asiste.value = registro.asiste;
      cuenta.adultos = Math.max(1, registro.adultos);
      cuenta.menores = registro.menores;
    }
    formulario.hidden = false;
    gracias.hidden = true;
    errorEnvio.hidden = true;
    marcarNombre(false);
    pintarAsiste();
    pintarContadores();
    hoja.showModal();
  });

  $$("[data-cerrar]").forEach((b) => b.addEventListener("click", () => hoja.close()));
  hoja.addEventListener("click", (e) => { if (e.target === hoja && e.clientY < hoja.getBoundingClientRect().top) hoja.close(); });
  formulario.addEventListener("change", pintarAsiste);
  campoNombre.addEventListener("input", () => marcarNombre(false));
  $$("[data-paso]").forEach((b) => b.addEventListener("click", () => {
    cuenta[b.closest("[data-contador]").dataset.contador] += Number(b.dataset.paso);
    pintarContadores();
  }));

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();
    const campos = formulario.elements;
    const asiste = campos.asiste.value;
    const datos = {
      id,
      nombre: campoNombre.value.trim().replace(/\s+/g, " "),
      asiste,
      adultos: asiste === "si" ? cuenta.adultos : 0,
      menores: asiste === "si" ? cuenta.menores : 0,
      telefono: campos.telefono.value.trim(),
      sitio: campos.sitio.value,
    };
    if (datos.nombre.length < 2) { marcarNombre(true); campoNombre.focus(); return; }

    errorEnvio.hidden = true;
    if (!urlHoja) {
      errorEnvio.textContent = "Modo de prueba: no se guardó nada. Falta poner la URL de Google en urlHoja, al inicio de script.js.";
      errorEnvio.hidden = false;
      return;
    }

    enviar.disabled = true;
    enviar.textContent = "Enviando…";
    try {
      await guardarEnHoja(urlHoja, datos);
      const { sitio, ...guardado } = datos;
      registro = guardado;
      memoria.guardar(registro);
      pintarSeccion();
      $("#gracias-titulo").textContent = asiste === "si" ? "¡Nos vemos pronto!" : "Gracias por avisar";
      $("#gracias-texto").textContent = asiste === "si"
        ? `Registramos ${resumen(registro)}. Si algo cambia, puedes corregirlo desde aquí.`
        : "Registramos que no podrás acompañarnos. Si algo cambia, puedes corregirlo desde aquí.";
      formulario.hidden = true;
      gracias.hidden = false;
      gracias.focus();
    } catch {
      errorEnvio.textContent = "Tu respuesta no se guardó. Revisa tu conexión a internet y toca otra vez el botón.";
      errorEnvio.hidden = false;
    } finally {
      enviar.disabled = false;
      enviar.textContent = "Confirmar asistencia";
    }
  });

  pintarSeccion();
  pintarContadores();
}

async function guardarEnHoja(url, datos) {
  const control = new AbortController();
  const reloj = setTimeout(() => control.abort(), 25000);
  try {
    // text/plain evita la verificación CORS previa, que Apps Script no responde
    const respuesta = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "text/plain;charset=utf-8" },
      body: JSON.stringify(datos),
      signal: control.signal,
    });
    const resultado = await respuesta.json();
    if (!resultado.ok) throw new Error(resultado.error);
  } finally {
    clearTimeout(reloj);
  }
}

/* ---------- Inicio ---------- */
llenarTextos();
iniciarFranjas();
iniciarSobre();
iniciarAsistencia();
ajustarNombre();
document.fonts.ready.then(ajustarNombre);
addEventListener("resize", ajustarNombre);
