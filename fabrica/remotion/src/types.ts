// Mismo formato que manda el nodo "Render JSON" de n8n
export type SceneType =
  | "stock" | "big_text" | "question" | "counter" | "icon_grid"
  | "traffic_light" | "crowd" | "walkers" | "cta";

export type Scene = {
  type: SceneType;
  label: string;
  big_text: string;
  number: number;
  emoji: string;
  color: string;
  broll_query: string;
};

export type Beat = {
  text: string;
  audio?: string;
  duration?: number; // segundos de audio; lo calcula server.mjs leyendo el .wav
  emphasis_words: string[];
  visual_query?: string;
  zoom_punch?: boolean;
  scene: Scene;
};

export type VideoProps = {
  fps: number;
  width: number;
  height: number;
  pad_seconds: number;
  title: string;
  caption?: string;
  hashtags?: string[];
  beats: Beat[];
};
