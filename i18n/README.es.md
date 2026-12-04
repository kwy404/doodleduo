<p align="center">
  <picture>
    <source media="(prefers-color-scheme: light)" srcset="../assets/banner.svg">
    <img src="../assets/banner-dark.svg" width="100%" alt="doodleduo: Mabel y Otto, dos patitos de goma en una bañera detrás de un espejo empañado">
  </picture>
</p>

<h1 align="center">doodleduo</h1>

<p align="center">Una pizarra infinita para dibujar a la vez con amigos, de navegador a navegador.<br>
<a href="https://kwy404.github.io/doodleduo/es/">Sitio</a> &middot; <a href="https://kwy404.github.io/doodleduo/app/">Abrir la app</a> &middot; También en: <a href="../README.md">English</a> &middot; <a href="README.pt-BR.md">Português</a> &middot; <a href="README.ja.md">日本語</a></p>

Pulsa **Invitar amigos** y comparte seis palabras, un código QR o un enlace (los tres llevan las mismas palabras). Tu amigo lo pega, lo escanea o lo abre y los dos estáis ya en la misma pizarra sin fin: sin código que escribir de vuelta y nada que aprobar. Luego dibujad mientras habláis: chat con respuestas y reacciones, llamada de voz con supresión de ruido fuerte, burbujas de cámara junto a cada cursor y pantalla compartida. Hasta 5 personas, sin cuenta y sin servidor nuestro en medio. Las pizarras se guardan en tu navegador.

## Qué incluye

- Lápiz suave sensible a la presión, resaltador, borrador, formas, flechas y texto.
- Notas e imágenes: pega o suelta una y se comprime y se envía a todos.
- Cursores en vivo con color y nombre en cada pantalla.
- Seleccionar, mover, cambiar de tamaño y duplicar, con deshacer y rehacer por persona.
- Ediciones que se unen: un CRDT mantiene idénticas todas las copias del tablero.
- Tableros guardados en IndexedDB y exportados como PNG, SVG o archivo de tablero.
- Chat con respuestas y reacciones, guardado con el tablero.
- Voz con supresión de ruido fuerte, burbujas de cámara y pantalla compartida.
- Desplazar y hacer zoom con dos dedos en el móvil, y una app instalable que abre sin conexión.
- Cuatro idiomas en la app y en el sitio: inglés, portugués, español y japonés.

## Conexión en un paso

1. Quien invita recibe seis palabras (66 bits aleatorios de la lista BIP39 en inglés), un código QR y un enlace de invitación con botón Copiar. Los tres llevan las mismas palabras y sirven una vez, durante diez minutos. El enlace es así: `.../app/#join=palabra-palabra-palabra-palabra-palabra-palabra`. Las palabras van en el hash, que el navegador nunca envía a ningún servidor. Abrirlo entra al instante y la app borra las palabras de la barra de direcciones. Pegar la frase o el enlace en cualquier casilla reparte una palabra por casilla.
2. Los dos dispositivos derivan un tema y una clave AES-GCM de las palabras (PBKDF2 y luego HKDF) y se encuentran en varios brokers MQTT públicos a la vez. Los brokers solo ven un tema al azar y datos cifrados. La oferta y la respuesta WebRTC viajan selladas con esa clave.
3. Las palabras son la prueba. Solo un dispositivo que las conoce puede leer la oferta sellada o sellar una respuesta, así que un extraño en el relay no entra. No hay ningún paso después: el amigo no escribe palabras de vuelta y quien invita no aprueba nada. Ambos lados se conectan en cuanto llega la respuesta.

Quien ya está en un tablero puede invitar a la siguiente persona. La malla presenta a los recién llegados a todos y reenvía por un miembro cuando dos personas no se alcanzan directamente.

### Los amigos con los que dibujaste vuelven solos

Al terminar la conexión, cada lado guarda un secreto largo y aleatorio (132 bits) en su propio navegador, entregado dentro del enlace cifrado. La próxima vez que abráis el mismo tablero, los amigos recordados se encuentran y se reconectan sin una invitación nueva, y los tableros se unen. Para evitarlo, olvida a un amigo en los ajustes.

## Charla mientras dibujas

Todos en el tablero pueden unirse a la llamada. Silencia, apaga la cámara, comparte pantalla y elige micrófono, cámara y altavoz en los ajustes (el cambio vale durante la llamada). La supresión de ruido fuerte usa los filtros del navegador más nuestro AudioWorklet de DSP; la prueba de micrófono te deja oírte después.

## Por qué todos ven el mismo tablero

Cada elemento es un mapa de campos, y cada campo es un registro en el que gana la última escritura, marcado con un tiempo de Lamport y el id de la réplica. Borrar también es un campo, así que deshacer es solo una escritura más nueva. Los trazos son listas ordenadas de puntos a las que solo añade su autor, así que los fragmentos pueden llegar tarde o repetidos y seguir encajando. Quien entra tarde une el estado completo en partes pequeñas y pide las imágenes que le faltan; las imágenes se nombran con su SHA-256 y se comprueban al llegar. Las pruebas ejecutan miles de ediciones concurrentes al azar en tres réplicas sobre una red que pierde y reordena mensajes y exigen resultados idénticos.

## En tu idioma

La app y el sitio vienen en inglés, portugués, español y japonés. El idioma se elige según tu navegador y se cambia en los ajustes (app) o en el menú de idioma (sitio). Los ajustes usan controles propios, aptos para teclado, en lugar de los del navegador.

## Límites honestos

- Dibujar juntos exige que al menos una persona tenga el tablero abierto. Ningún servidor guarda tableros.
- La conexión depende de brokers MQTT públicos que no son nuestros. Si ninguno responde, falla con un mensaje claro.
- Algunas redes bloquean las conexiones directas. La app comprueba al empezar si responden los servidores STUN públicos. No trae ningún servidor TURN; puedes añadir el tuyo en los ajustes.
- Los tableros viven en el almacenamiento de tu navegador. Borrar los datos del sitio los elimina, así que exporta un archivo de tablero para guardar una copia.
- Quien tenga las palabras durante sus diez minutos puede entrar, así que compártelas solo con quien quieres.
- Las llamadas son una malla completa: con cinco personas cada dispositivo envía voz y cámara cuatro veces, lo que pide una buena subida.

## Desarrollo

```bash
npm install
npm test          # unit tests: CRDT, pairing, mesh, QR, languages
npm run lint      # ESLint
npm run rules     # house rules: no emoji, no long dashes, no product names
npm run site:build   # build the site in four languages
npm run check:i18n   # all languages, SEO tags, READMEs, SVGs
npm run e2e       # browsers join by link, words and QR code, then draw, chat and call
```

El sitio y la app son archivos estáticos en `docs/` con rutas relativas. Los módulos compartidos viven en `src/` y se copian a `docs/app/core/` con `npm run core`. El sitio se genera con `site/build.mjs` a partir de `site/i18n/*.json`. Los estilos usan [Monsoon](https://kwy404.github.io/monsoon/) y la interfaz se declara con [Voodoo.js](https://kwy404.github.io/Voodoo.js/).

## Licencia

[MIT](../LICENSE), hecho por [Alexandre Kohler](https://github.com/kwy404).
