# Invitación de XV años

| Archivo | Para qué sirve | ¿Se edita? |
|---|---|---|
| `script.js` | Todos los datos de la fiesta, en el bloque `INVITACION` del inicio | **Sí** |
| `index.html` | Título e imagen que muestra WhatsApp (dentro de `<head>`) | **Sí**, solo esas líneas |
| `assets/cancion.mp3` | Canción de fondo | **Sí**, reemplázala |
| `styles.css` | Diseño; la paleta de colores está al inicio | Opcional |
| `google-sheets/Code.gs` | Código que se pega en Google para guardar la asistencia | Solo `MAX_PERSONAS` |
| `adornos.css`, resto de `assets/` | Azulejos, sello, papel, tipografías y generador de QR | No |

Para verla en tu computadora, abre `index.html` con doble clic.

## 1. Cambia los datos

Abre `script.js` y edita el bloque `INVITACION`.

- El día de la semana se calcula solo a partir de `fecha`.
- Si el nombre es largo, la letra se reduce para que quepa.
- Para ocultar la mesa de regalos, deja `tiendas: []`. Para ocultar el álbum, deja `enlace: ""`.

Después cambia en `index.html` las líneas marcadas con **EDITA AQUÍ**: nombre, fecha y la dirección de GitHub Pages.

## 2. Pon la canción

Reemplaza `assets/cancion.mp3` conservando ese nombre. Procura que pese menos de 5 MB para que cargue rápido con datos móviles. La que viene incluida es una melodía de prueba.

La música empieza al tocar el sobre, porque los navegadores bloquean el audio automático.

## 3. Conecta la hoja de asistencia

Usa de preferencia una cuenta personal de Gmail. En una cuenta de trabajo o escuela, el administrador puede tener bloqueado el acceso público que se necesita.

1. Crea una hoja de cálculo en Google Sheets.
2. Entra a **Extensiones > Apps Script**, borra lo que aparezca y pega el contenido de `google-sheets/Code.gs`. Guarda.
3. Elige la función `configurar` en la barra superior y toca **Ejecutar**. Google pedirá permisos. Si avisa que no verificó la app, entra a **Configuración avanzada** y continúa: es tu propio código.
4. Toca **Implementar > Nueva implementación** y elige **Aplicación web**:
   - Ejecutar como: **Yo**
   - Quién tiene acceso: **Cualquier usuario** (la opción que no pide cuenta de Google)
5. Copia la URL que termina en `/exec` y pégala en `urlHoja`, dentro de `script.js`.
6. Abre esa URL en una ventana de incógnito. Debe responder `"Conexión lista"`.

Si después modificas `Code.gs`, entra a **Implementar > Administrar implementaciones**, edita la existente y elige **Nueva versión**. Así la URL no cambia.

### Qué verás en la hoja

- **Resumen**: total de personas, adultos, menores y cuántas respuestas dicen que sí o que no.
- **Confirmaciones**: un renglón por registro.
- Si un invitado corrige su respuesta desde el mismo celular, se actualiza su renglón y no se cuenta doble.
- Si llega el mismo nombre desde otro celular, se guarda aparte con la nota **Nombre repetido**, para que el organizador decida cuál conservar.

## 4. Publica en GitHub Pages

1. Crea un repositorio **público** y sube el contenido de esta carpeta, con `index.html` en la raíz. La carpeta `google-sheets` no hace falta subirla.
2. Entra a **Settings > Pages**. En **Source** elige **Deploy from a branch**, rama `main`, carpeta `/ (root)`, y guarda.
3. En unos minutos quedará en `https://TU-USUARIO.github.io/TU-REPOSITORIO/`.

La lista de invitados vive en tu hoja de Google y no en el repositorio.

## 5. Prueba antes de enviarla

1. Como **invitado**, abre el enlace en un iPhone y en un Android: toca el sobre, revisa la música y los mapas, y confirma asistencia para 2 adultos y 1 menor.
2. Como **organizador**, revisa que en **Resumen** aparezcan 3 personas.
3. Como **invitado**, toca **Cambiar mi respuesta** y baja a 2 personas. El renglón debe actualizarse.
4. Como **organizador**, borra los renglones de prueba en **Confirmaciones**.

WhatsApp guarda la vista previa de cada enlace. Si cambias la imagen o el título después de compartirlo, agrega `?v=2` al final del enlace para que la vuelva a leer.
