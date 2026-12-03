import type { VideoProps } from "./types";

// Solo para ver el diseño en "npm run dev" (sin audio)
const s = (type: string, extra: Record<string, unknown> = {}) => ({
  type, label: "", big_text: "", number: 0, emoji: "", color: "yellow", broll_query: "", ...extra,
}) as VideoProps["beats"][number]["scene"];

export const sampleProps: VideoProps = {
  fps: 30, width: 1080, height: 1920, pad_seconds: 0.5,
  title: "Los pulpos tienen tres corazones",
  beats: [
    { text: "Los pulpos tienen tres corazones y sangre azul", duration: 2.6, emphasis_words: ["tres", "azul"], zoom_punch: true,
      scene: s("big_text", { big_text: "3 corazones", emoji: "🐙", label: "Océano" }) },
    { text: "Dos bombean sangre a las branquias", duration: 2.2, emphasis_words: ["branquias"],
      scene: s("counter", { number: 2, big_text: "corazones extra", emoji: "🫀" }) },
    { text: "Ocho de cada diez especies son venenosas", duration: 2.4, emphasis_words: ["venenosas"],
      scene: s("icon_grid", { number: 16, emoji: "🐙" }) },
    { text: "¿Y sabes por qué su sangre es azul?", duration: 2.0, emphasis_words: ["azul"],
      scene: s("question", { big_text: "¿Por qué?" }) },
    { text: "Usan cobre en vez de hierro para el oxígeno", duration: 2.6, emphasis_words: ["cobre"],
      scene: s("stock", { broll_query: "copper" }) },
    { text: "Miles de personas lo buscan cada día", duration: 2.2, emphasis_words: ["miles"],
      scene: s("crowd", { number: 5000, emoji: "🧑" }) },
    { text: "Las ciudades nunca duermen", duration: 1.8, emphasis_words: ["nunca"],
      scene: s("walkers", { big_text: "Sin parar" }) },
    { text: "Esperar el semáforo te quita dos semanas al año", duration: 2.6, emphasis_words: ["semanas"],
      scene: s("traffic_light", { big_text: "2 semanas" }) },
    { text: "Sígueme para la parte dos", duration: 1.8, emphasis_words: ["parte"],
      scene: s("cta", { big_text: "Sígueme", emoji: "👆" }) },
  ],
};
