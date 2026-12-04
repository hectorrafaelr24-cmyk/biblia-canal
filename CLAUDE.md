# Biblia del canal: historias animadas para TikTok

Léela completa al empezar cada sesión. Aquí está todo lo aprendido. Cuando aprendas algo nuevo, escríbelo aquí y haz commit.

## 1. Objetivo
- Historias dramáticas en primera persona ("storytime"), en estilo webtoon/anime, contadas en partes. Lo que importa son las vistas.
- Formato vertical 9:16, 1080×1920.
- No copiamos personajes ni arte de otros canales, y tampoco los damos a Flux como referencia. Solo tomamos el estilo general del género.

## 2. Quién hace qué
| Pieza | Quién |
|---|---|
| Guion e historia | Gemini (n8n, "Prompt Maestro"); si falla, Groq y luego Ollama |
| Dibujos | Flux 2 Klein 4B en Cloudflare Workers AI |
| Voz | Kokoro TTS |
| Animación y render | Remotion (`MotionVideo.jsx`). Claude solo anima y renderiza, sin gastar Pro en cada video |

## 3. Flux 2 Klein 4B (Cloudflare)
- Modelo: `@cf/black-forest-labs/flux-2-klein-4b`. Se llama con un POST multipart que lleva `prompt`, `width`, `height` e `input_image_0..3`. Acepta máximo **4 referencias**. Regresa `result.image` en base64.
- Costo: una imagen de 768×1344 con 1 referencia gasta unas 178 neuronas. El límite gratis es de 10,000 neuronas al día (se reinicia a las 00:00 UTC), o sea unas 56 imágenes diarias.
- La licencia comercial está **pendiente de confirmar** (términos de BFL).

## 4. Estilo del género (estudio de `referencias`, 33 imágenes, 3 de diciembre de 2026)
Lo que se repite en casi todas:
1. **Línea:** delgada, café oscura o negra, de grosor parejo, sin sombreado con línea.
2. **Color:** plano (cel shading), con 1 tono de sombra suave. La piel es durazno claro y no se usan texturas.
3. **Rim light:** un **brillo crema o blanco en el borde de la silueta**, casi siempre en un solo lado (el de la luz). Es la marca más clara del estilo.
4. **Luz:** cálida de atardecer o luz suave de interior, con resplandor (bloom) y un velo de grano ligero.
5. **Fondo:** muy desenfocado, como foto o render con profundidad de campo. El personaje siempre está nítido. Lugares de vida diaria: escuela, cuarto, cocina, calle, ciudad y escenario.
6. **Encuadre:** la mayoría de las tomas son close-up o plano medio (del pecho para arriba), en 3/4 y con el personaje algo descentrado. Las tomas de cuerpo completo son pocas. Hay escenas de 2 o 3 personajes para pleitos, parejas o amigas.
7. **Caras:** webtoon estilizado, con rostro alargado y mentón fino. Los ojos son almendrados y medianos, no gigantes. La nariz es una línea mínima.
8. **Expresiones exageradas:**
   - Enojo: dientes apretados y cejas bajas.
   - Pena: rubor con rayitas diagonales en las mejillas.
   - Tristeza: mirada hacia abajo.
   - Presumido: media sonrisa.
   - Felicidad: ojos cerrados.
9. **Personajes:** adolescentes o jóvenes, delgados y con ropa casual de moda. Cada uno tiene **un rasgo que lo identifica**: diadema, audífonos, lentes rojos, mechón de color, pasador o gorro. El pelo de color (azul, rojo, rosa o verde) se usa mucho.

### Receta de prompt (probada, v1)
```
<encuadre>, <personaje con su rasgo identificador>, <emoción exagerada + gesto>, <lugar>.
2D anime webtoon illustration, thin dark brown lineart, flat cel shading with one soft shadow tone,
bright cream rim light glowing along the character silhouette, warm golden hour lighting with soft bloom,
blurred painterly background with shallow depth of field, subtle film grain, slender young character, no text
```
Resultado en `pruebas/2026-12-03_estilo_v1.jpg`.
- **Ya sale bien:** emociones fuertes (pena con rubor, enojo con dientes), luz cálida, colores planos, encuadres variados.
- **Falta por corregir (v2):**
  - El rim light sale como contorno blanco parejo, tipo sticker. Hay que pedirlo de un solo lado: `rim light only on one side`.
  - El fondo sale demasiado nítido. Hay que pedir `heavily blurred background, strong bokeh`.
  - Las caras salen redondas, de anime genérico. Hay que pedir `slim elongated webtoon face, narrow chin, medium almond eyes`.
  - Sin referencia, el personaje cambia de peinado entre imágenes. Hay que usar siempre una hoja maestra.

### Receta v2 "otaku" (probada, mejor que v1)
```
anime screenshot, Korean webtoon manhwa style, otaku anime aesthetic, slim elongated face, narrow pointed chin,
medium almond-shaped eyes with detailed glossy irises and long eyelashes, thin dark brown lineart,
flat cel shading with one soft shadow tone, glowing warm rim light only on one side of the silhouette,
backlight with soft bloom and lens glow, heavily blurred background with strong bokeh and shallow depth of field,
subtle film grain, no text, no watermark
```
- Hoja maestra en `personajes/chica_listón_rojo_maestra.png`. Las escenas se generan con esa hoja como referencia y salen idénticas en cara, pelo, listón, lunar y ropa.
- Video de prueba: `pruebas/2026-12-03_historia_4s.mp4`, armado con `pruebas/Historia.jsx`:
  - 3 tomas: shock, llanto y enojo.
  - Efectos: zoom lento, punch, temblor, destello al cortar, partículas de luz, viñeta, tinte por emoción y subtítulos.
- **Filtro de Cloudflare:** "17 year old" junto con "furious" y "fist" fue bloqueado (error 3030). No pongas edades en los prompts de escenas; usa "the same character from the reference".
- **Pendiente:** las 3 tomas salieron con la misma pose de frente. Hay que variar ángulos: perfil, picada, de espaldas, plano lejano.

### Receta v3 "plano tipo TV" (la mejor hasta ahora)
```
2D anime TV screenshot, webtoon storytime animation style, simple flat colors, almost no shading,
no gradients on the character, simple eyes with small irises and one small highlight,
sharp thin dark reddish-brown lineart, thick glowing pale yellow rim light outlining the silhouette on the lit side,
background is a blurry out-of-focus 3D rendered scene with strong depth of field, slight chromatic aberration, soft bloom,
no text, no watermark
```
- La v2 se veía demasiado pulida, "de IA", porque pedía ojos brillantes, bloom y destellos de lente. La v3 es más plana y se parece más al género.
- Hoja maestra v3: `personajes/chica_listón_rojo_maestra_v3.png`.

### Técnica de animación (probada en `pruebas/2026-12-03_historia_v3.mp4`, código en `pruebas/Historia2.jsx`)
- **Variantes para animar:** se piden a Flux con la imagen base como referencia y el prompt `Same picture as the reference, unchanged composition and lighting, ... only change: eyes closed / lips apart talking`.
- **Flux vuelve a dibujar toda la imagen**, con cambios mínimos en todos lados. Por eso no se alterna la imagen completa: se recorta solo la zona de los ojos y de la boca en un parche con borde suave (elipse con desenfoque de 9 a 14 px) y se pone encima de la base.
- **Boca:** alterna cada 4 cuadros, con pausas. **Parpadeo:** 3 a 4 cuadros, cada unos 2 segundos.
- **Shock:** zoom de golpe (spring), temblor que se apaga, líneas de impacto y destello blanco.
- **Llanto:** acercamiento lento, tinte azul (soft-light) y lluvia.
- **Filtro de Cloudflare (error 3030):** bloquea al azar palabras como "school", "mouth open", "gritted teeth", "furious" o edades. Si pasa, cambia la redacción, por ejemplo "lips apart", "upset and scowling" o "young woman".
- **Pendiente:** la toma de enojo de perfil no salió (Flux repite la pose de la maestra). Los ángulos extremos todavía cuestan trabajo.

### Personaje del usuario: chico de pelo verde (`personajes/chico_verde_ref.png`)
- El usuario lo generó en horizontal. Para pasarlo a vertical se usa como referencia con el prompt `exact same art style, colors, lineart and lighting as the reference image`, y sale idéntico.
- Prueba: `pruebas/2026-12-03_chico_azotea.mp4` (código en `pruebas/Historia3.jsx`). 3 tomas: habla en la azotea (boca y parpadeo con parches), revisa el celular con una sonrisa y se va de espaldas al atardecer con viento.
- Flux sí da ángulos distintos (de espaldas, con el celular) cuando la referencia es la imagen original y no una hoja maestra de frente.
- Con las variantes, Flux mueve un poco la cara completa. El parche de la boca va **chico** (elipse de unos 100×60 px) para que no se note una doble línea de mandíbula.

## 4b. Estudio de un video real del género (14 min, 24 fps, 3 de diciembre de 2026)
Medido con ffmpeg, sin copiar nada del video.
- **Formato:** la animación es **horizontal 16:9** puesta en medio de un video vertical, con barras negras. Arriba va el título del canal y no hay subtítulos sobre el dibujo. Por eso conviene generar las imágenes en **1344×752**.
- **Ritmo:**
  - Una toma dura en promedio **2.75 s** (la mitad está entre 1.5 y 4 s).
  - Las escenas tranquilas duran 3–4 s. En peleas o revelaciones los cortes van de **0.5 a 1.5 s**.
  - En 14 minutos hay unos 200 cambios de toma.
- **Movimiento:**
  - Solo el 18% de los cuadros es idéntico al anterior. El 53% tiene cambios leves (la cámara se mueve un poco, respiración) y el 24% tiene movimiento real.
  - **Nunca se queda congelado.**
  - Animan "en 2s y 3s": cada dibujo se mantiene 2–3 cuadros.
- **Técnicas que se repiten:**
  1. **Boca con 3 o 4 formas** (cerrada, entreabierta, abierta, dientes) que cambian cada 2–3 cuadros. No es solo abrir y cerrar.
  2. **Gestos por cambio de pose:** levanta la mano, ladea la cabeza. La cabeza se mueve un poco mientras habla.
  3. **Toma por encima del hombro:** el que escucha queda de espaldas, oscuro y en primer plano.
  4. **Close-up extremo de la boca o de los ojos** en los momentos fuertes.
  5. **Líneas de velocidad diagonales** y fondo de color plano (rojo para enojo o shock) en las reacciones.
  6. **Toma de inserto** de un objeto: el celular con el chat, una carta.
  7. Fondos 3D desenfocados y personajes en 2D plano.
- **Cómo lo imitamos:** `pruebas/2026-12-03_imitacion_10s.mp4`, código en `pruebas/Historia4.jsx`.
  - 6 tomas: hablando, gesto, celular, shock con fondo rojo, boca en close-up extremo y enojo con fondo azul.
  - La boca alterna m1/m2/m3 (variantes de la imagen completa, cada 3–4 cuadros).
  - Las variantes mueven un poco la cara y se ve como si la cabeza se moviera al hablar, igual que en el género. Para formato horizontal esto funciona mejor que los parches.
- **Pendiente:** transcribir el audio (no hay Whisper instalado) para estudiar cómo cuentan la historia.

## 4c. Segundo video del género (7.5 min, 1024×576 horizontal completo, 30 fps)
- **Mismo ritmo que el primero:** una toma dura en promedio **2.6 s** (la mitad entre 1.5 y 3.8 s). Esto ya es regla: **tomas de unos 2.5–3 s y cortes de menos de 1 s en los picos.**
- **Más quieto que el primero:** 48% de los cuadros son idénticos. Se puede animar barato y funciona igual.
- **Gestos:** en 3 s de diálogo el personaje cambia **unas 5 poses de manos** (mano al pecho, palma arriba, mano extendida). Cada pose se queda 0.3–0.6 s. Esto es lo que más da sensación de "animado". Hay que pedir a Flux **3 a 5 poses de gesto** por toma de diálogo.
- **Toma por encima del hombro** muy usada: el que escucha queda como silueta oscura y desenfocada en primer plano.
- **Reacción cómica exagerada:** ojos en blanco brillantes, venita de enojo, boca enorme, fondo con **rayos radiales** en tonos rosa o rojo, puños apretados. Dura 0.5–1 s y luego regresa a la toma normal.
- **Estilos:** son distintos entre canales (uno más plano tipo webtoon, otro más "anime de tele"). Lo que se repite es la estructura (ritmo, gestos y reacciones), no un dibujo exacto.

### Trucos para animar menos (observación del usuario, confirmada en los 2 videos)
- Casi no se mueve el cuerpo. La animación es **la cara**: cambios de expresión, boca y parpadeo.
- El que escucha sale **de espaldas o como silueta**, y así no necesita boca ni expresión.
- Diálogos con **plano y contraplano reusando las mismas 2 imágenes**. Se corta entre caras en vez de animar cuerpos.
- Movimiento "gratis": paneo o zoom lento de cámara sobre una imagen fija, y tomas de inserto (celular, objeto).
- **Cálculo de imágenes:** con tomas de 2.6 s y reusando ángulos, un minuto pide unas **8–10 imágenes únicas** más sus variantes de boca y expresión. El límite gratis de Flux (~56 al día) da para **1–2 minutos de video al día**. Ese es el cuello de botella.

### "La onda": escena emocional quieta (`pruebas/2026-12-03_la_onda_10s.mp4`, código en `pruebas/Historia5.jsx`)
- **Receta:** 1 plano abierto, más un **close-up sacado con zoom de cámara (×2) sobre la misma imagen**. Flux no respetó "medium close-up" y volvió a dar plano abierto, pero el recorte sirve igual y ahorra imágenes.
- **Vida sin moverse:**
  - Respiración (escala ±0.3%) y parpadeo lento (5 cuadros).
  - Boca suave cada 5 cuadros.
  - **Lágrima por disolvencia** (variante "a single tear" que aparece en 25 cuadros).
  - Luz de luna que pulsa, polvo flotando, aberración cromática (dos drop-shadow de color) y fundido a negro.
- Si el fondo es una pared lisa, se pueden alternar variantes completas sin parches: los cambios casi no se notan.
- Para que el personaje no se vea infantil, pide `adult proportions` / `young woman`.

## 4d. Composición genérica "Storytime" (4 de diciembre de 2026)
- Código: `fabrica/remotion/src/Storytime.jsx` (registrada en `Root.tsx`). Lee el JSON del episodio (`fabrica/ep01/props.json`) y arma todo solo.
- Por beat: `toma` (talk/insert/mood/react), `img`, `bocas` [entreabierta, abierta], `parpadeo`, `lagrima`, `camara` {z:[ini,fin], ox, oy}, `color`, `enfasis`, `sfx`, `audio`, `dur`, `env` (volumen por cuadro), `palabras` [[palabra, segundo]].
- Global: `titulo`, `parte`, `cara` [x%, y%] donde está la cara (para los close-ups), `musica`, `base` (solo para el servidor).
- Qué hace solo: recorta silencios del audio, divide cada beat en tomas de ~2.8 s alternando close-up y plano medio de la misma imagen, react corta a 0.7 s de golpe, boca de 3 formas según el volumen (cada 2 cuadros), parpadeo, lágrima por disolvencia, subtítulos de 3 palabras estilo Zodiaco, whoosh en insert, golpe en react, música de fondo y tarjeta final "CONTINUARÁ… PARTE 2".
- Render desde la PC (dentro de `fabrica/remotion`, tras `npm install`):
  `npx remotion render Storytime C:\Users\hecto\OneDrive\Desktop\fabrica\videos\ep01.mp4 --props=..\ep01\props.json --public-dir=..\ep01`
- Servidor para n8n (`server.mjs`): POST /render con `{"composition":"Storytime","output":"/files/videos/ep01.mp4","props":{...,"base":"/files/ep01"}}`. Si faltan `dur` o `env`, los calcula del .wav (comprobado: da la misma envolvente que la del ep01). Si faltan `palabras`, los subtítulos se reparten por largo de palabra.
- Resultado: `fabrica/videos/ep01_la_foto_que_me_envio.mp4` (30 s, se renderiza en ~1.5 min).
- Pendiente: tiempos por palabra reales en n8n con Whisper de Cloudflare (`@cf/openai/whisper`) en vez de estimarlos; nodo de n8n que arme el JSON y llame a /render.

## 5. Reglas aprendidas
- **No tocar la configuración de Claude Code del usuario** (settings, statusline, plugins): la está entrenando para los renders. En todo lo demás, ahorrar tokens del Pro.
- **Cada personaje lleva su propia hoja maestra.** Con 2 personajes se mandan las 2 referencias. Si no, el segundo copia ropa y cara del primero.
- **Las emociones se piden exageradas.** Las suaves no salen.
- **Siempre se indica encuadre y pose.** Si no, se repite la pose de frente de la hoja maestra.
- Descartado:
  - Dibujar con código SVG: se ve amateur.
  - La API de imágenes de Gemini: el plan gratis da 0.
  - Abrir varias cuentas de Cloudflare: va contra sus términos.
- **Para estudiar barato:**
  - Fotos en hojas de contacto de 3×3 (unas 1,500 tokens por hoja).
  - Clips en tiras de 4 a 6 cuadros.
  - Una carpeta por sesión, en sesión nueva.

## 6. Estado y próximos pasos
- [x] Estudio de 33 imágenes y receta de prompt v1.
- [ ] Faltan **clips de video** (2–5 s, .mp4, subidos sueltos, no en .rar): ritmo de cortes y movimiento.
- [ ] Probar la receta v2 con las correcciones de arriba.
- [ ] Hacer la hoja maestra de los personajes recurrentes con la receta v2.
- [x] Prueba animada en Remotion con esas imágenes.
- [x] Composición genérica Storytime y episodio 1 renderizado.
- [ ] Conectar Storytime a n8n (Gemini → Flux → Kokoro → /render).
- [ ] Prompt Maestro de historias, y conectar Flux en n8n (`fabrica_tiktok_v2_ilustraciones.json` usa Flux 1 schnell: cambiarlo a klein).
- [ ] Pendiente del usuario: en n8n, "Gemini Genera Lote 5" → Settings → On Error → Continue.
- [ ] Confirmar la licencia de klein 4B.
