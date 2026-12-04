# Prompt para empezar una sesión nueva

Copia todo lo de abajo y pégalo en una sesión nueva de Claude Code abierta en la carpeta `biblia-canal`.

---

Hola. Soy Héctor. Trabajamos juntos en mi **fábrica de TikToks**. Antes de hacer nada, lee `CLAUDE.md`: es la Biblia del canal y trae todo lo aprendido. Aquí va el resumen.

**Objetivo**
- Canal de TikTok de **historias animadas estilo anime/webtoon** ("storytime" dramático en primera persona, contado en partes). Lo que importa son las vistas.
- Formato del género: la animación va **horizontal 16:9 en medio de un video vertical** con barras negras y título arriba. Las tomas duran unos **2.6 s**, y en los momentos fuertes se corta cada 0.5–1 s.
- Su truco es **animar poco**: el cuerpo casi quieto, y lo que se anima es la cara (boca con 3–4 formas, parpadeo, cambio de expresión). Usan plano y contraplano, el que escucha de espaldas, zoom lento, tomas del celular y reacciones exageradas con líneas de velocidad.
- Se copia la estructura y la vibra, **nunca personajes ni arte de otros canales**.

**Quién hace qué**
- **Guion:** Gemini en n8n ("Prompt Maestro"). Si falla, entra Groq y luego Ollama.
- **Dibujos:** Flux 2 Klein 4B en Cloudflare Workers AI (cuenta `4dde7e5ea25087d86b075a51c8500fc3`, ~56 imágenes gratis al día; el token lo tengo yo). Acepta hasta 4 imágenes de referencia para mantener al personaje igual.
- **Voz:** Kokoro (local, en n8n). Para pruebas sirve Deepgram Aura-2 español en Cloudflare (`@cf/deepgram/aura-2-es`, voces como "celeste").
- **Animación y render:** Remotion. Claude solo construye la fábrica y anima; no hace cada video a mano, para no gastar mi plan Pro.

**Recetas probadas** (detalle en CLAUDE.md)
- Prompt de estilo **v3, "plano tipo TV"**: colores planos, línea fina y brillo de borde.
- Variantes "same picture as the reference, only change: eyes closed / lips apart" para parpadeo y boca.
- **Parches** (recortar solo ojos o boca) cuando el fondo tiene detalle. Si el fondo es liso, se alterna la imagen completa.
- El close-up se saca con **zoom de cámara** sobre la misma imagen.
- **Filtro de Cloudflare (error 3030):** cambia palabras como edades, "school", "mouth open" o "furious".

**Dónde está todo** (repo `hectorrafaelr24-cmyk/biblia-canal`)
- `CLAUDE.md` → la Biblia.
- `pruebas/` → videos de prueba y su código (Historia1–5.jsx). Los mejores: `2026-12-03_la_onda_10s.mp4` y `2026-12-03_imitacion_10s.mp4`.
- `personajes/` → hojas maestras: chica del listón rojo, chico de pelo verde (mi personaje), chica de la diadema.
- `fabrica/ep01/` → **episodio 1 a medias**: guion, voz (8 audios), imágenes, `props.json` con envolvente de boca y tiempos por palabra, y efectos de sonido. **Falta armar la composición genérica "Storytime" en Remotion y renderizarlo.**
- `respaldo/` → todo como estaba el 3 de diciembre de 2026 (también la etiqueta `respaldo-2026-12-03`): mi `MotionVideo.jsx`, el proyecto Remotion (`respaldo/remotion`, corre `npm install`), workflows de n8n sin claves y `gen.sh` para Flux.
- `generar_imagen.ps1` → script para generar imágenes con referencia desde mi PC.

**Lo que quiero ahora**
1. Terminar el episodio 1 con una **composición genérica "Storytime"** que lea un JSON (tomas talk/insert/mood/react, boca sincronizada al audio, subtítulos palabra por palabra como en mi video del Zodiaco, música y efectos). Renderizarlo y guardarlo en `Escritorio\fabrica\videos`.
2. Conectarlo a mi n8n: Gemini escribe el guion y la lista de tomas, Flux dibuja, Kokoro hace la voz, Remotion renderiza, y todo cae en una carpeta del Escritorio.
3. Calidad de "obra maestra": que cada video supere al anterior.

**Mi PC**
- Windows. La carpeta de la fábrica es `C:\Users\hecto\OneDrive\Desktop\fabrica`. Ahí n8n, Kokoro y Remotion corren localmente.
- Ya quité la configuración de "freellmapi" de `~\.claude\settings.json` (respaldo en `settings.respaldo.json`) para usar mi plan Pro y no la API de pago.
- Pendiente en n8n: en el nodo "Gemini Genera Lote 5" → Settings → On Error → Continue.
- Pendiente: confirmar la licencia comercial de Flux Klein 4B.

**Cómo trabajar conmigo**
- Háblame en español casual, con pasos claros y comandos listos para copiar.
- Con calma, sin quemar mi plan Pro: lo pesado lo hace la fábrica.
- Todo lo que aprendas, escríbelo en `CLAUDE.md` y haz commit y push.
- **Nunca subas claves de API al repo.**
