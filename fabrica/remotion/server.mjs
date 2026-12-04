// Servidor que recibe a n8n: POST /render  {composition, output, props}
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderMedia, selectComposition } from "@remotion/renderer";

const PORT = Number(process.env.PORT || 3000);
const FILES_DIR = path.resolve(process.env.FILES_DIR || "/files"); // misma carpeta que n8n monta como /files
const BROWSER = process.env.REMOTION_BROWSER || null;

console.log("Preparando Remotion…");
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
console.log("Listo.");

// "/files/audio/x.wav" (ruta de n8n) -> ruta real dentro de FILES_DIR, sin dejar salir de ahí
const toLocal = (p) => {
  const real = path.resolve(FILES_DIR, String(p).replace(/^\/files\/?/, ""));
  if (real !== FILES_DIR && !real.startsWith(FILES_DIR + path.sep)) throw new Error(`Ruta fuera de ${FILES_DIR}: ${p}`);
  return real;
};

// Duración de un .wav leyendo su cabecera
export const wavSeconds = (buf) => {
  let off = 12, byteRate = 0;
  while (off + 8 <= buf.length) {
    const id = buf.toString("ascii", off, off + 4);
    const size = buf.readUInt32LE(off + 4);
    if (id === "fmt ") byteRate = buf.readUInt32LE(off + 16);
    if (id === "data") {
      if (!byteRate) break;
      return Math.min(size, buf.length - off - 8) / byteRate; // Kokoro a veces deja size=0xFFFFFFFF
    }
    off += 8 + size + (size % 2);
  }
  throw new Error("WAV sin cabecera válida");
};

// Volumen por cuadro (30 fps, 0–1) de un .wav PCM de 16 bits: mueve la boca en Storytime
export const wavEnvelope = (buf, fps = 30) => {
  let off = 12, rate = 0, ch = 1;
  while (off + 8 <= buf.length) {
    const id = buf.toString("ascii", off, off + 4), size = buf.readUInt32LE(off + 4);
    if (id === "fmt ") { ch = buf.readUInt16LE(off + 10); rate = buf.readUInt32LE(off + 12); }
    if (id === "data") {
      const end = Math.min(buf.length, off + 8 + size) & ~1, step = Math.round(rate / fps) * ch, env = [];
      for (let i = off + 8; i < end; i += step * 2) {
        let s = 0, k = 0;
        for (let j = i; j < Math.min(end, i + step * 2); j += 2, k++) s += buf.readInt16LE(j) ** 2;
        env.push(Math.sqrt(s / Math.max(1, k)));
      }
      const max = Math.max(...env) || 1;
      return env.map((v) => Math.round((v / max) * 1000) / 1000);
    }
    off += 8 + size + (size % 2);
  }
  throw new Error("WAV sin cabecera válida");
};

// Storytime: props.base = carpeta del episodio ("/files/ep01"); se completan dur y env leyendo cada audio
const prepStorytime = (props) => {
  const dir = toLocal(props.base);
  const beats = props.beats.map((b) => {
    if (!b.audio || (b.dur && b.env)) return b;
    const buf = fs.readFileSync(path.join(dir, b.audio));
    return { ...b, dur: b.dur ?? wavSeconds(buf), env: b.env ?? wavEnvelope(buf) };
  });
  return { ...props, beats, base: `http://localhost:${PORT}/files/${path.relative(FILES_DIR, dir).split(path.sep).join("/")}` };
};

let queue = Promise.resolve(); // un render a la vez para no ahogar la máquina

const render = async ({ composition = "MotionVideo", output, props }) => {
  if (!props?.beats?.length) throw new Error("props.beats vacío");
  if (!String(output).endsWith(".mp4")) throw new Error("output debe terminar en .mp4");
  const outFile = toLocal(output);
  if (composition === "Storytime") return renderComp(composition, output, outFile, prepStorytime(props));
  const beats = props.beats.map((b) => {
    if (!b.audio) return b;
    const file = toLocal(b.audio);
    return { ...b, duration: wavSeconds(fs.readFileSync(file)),
      audio: `http://localhost:${PORT}/files/${path.relative(FILES_DIR, file).split(path.sep).join("/")}` };
  });
  return renderComp(composition, output, outFile, { ...props, beats });
};

const renderComp = async (composition, output, outFile, inputProps) => {
  const comp = await selectComposition({ serveUrl, id: composition, inputProps, browserExecutable: BROWSER });
  fs.mkdirSync(path.dirname(outFile), { recursive: true });
  const t0 = Date.now();
  await renderMedia({ composition: comp, serveUrl, codec: "h264", crf: 18, outputLocation: outFile, inputProps, browserExecutable: BROWSER });
  return { ok: true, output, duration_seconds: comp.durationInFrames / comp.fps, render_seconds: (Date.now() - t0) / 1000 };
};

const send = (res, code, obj) => { res.writeHead(code, { "content-type": "application/json" }); res.end(JSON.stringify(obj)); };

http.createServer((req, res) => {
  if (req.method === "GET" && req.url === "/health") return send(res, 200, { ok: true });
  if (req.method === "GET" && req.url.startsWith("/files/")) {
    try {
      const file = toLocal(decodeURIComponent(req.url.split("?")[0]));
      const type = { ".wav": "audio/wav", ".png": "image/png", ".jpg": "image/jpeg", ".mp3": "audio/mpeg" }[path.extname(file)] || "application/octet-stream";
      res.writeHead(200, { "content-type": type, "content-length": fs.statSync(file).size });
      return fs.createReadStream(file).pipe(res);
    } catch { return send(res, 404, { error: "no existe" }); }
  }
  if (req.method === "POST" && req.url === "/render") {
    let body = "";
    req.on("data", (c) => (body += c));
    req.on("end", () => {
      let job;
      try { job = JSON.parse(body); } catch { return send(res, 400, { error: "JSON inválido" }); }
      queue = queue.then(() => render(job))
        .then((r) => { console.log("✔", r.output, `${r.render_seconds}s`); send(res, 200, r); })
        .catch((e) => { console.error("✖", e.message); send(res, 500, { error: e.message }); });
    });
    return;
  }
  send(res, 404, { error: "ruta no encontrada" });
}).listen(PORT, () => console.log(`Remotion escuchando en :${PORT}`));
