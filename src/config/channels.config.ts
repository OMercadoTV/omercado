export interface ChannelConfig {
  id: string;
  numero: number;
  nome: string;
  descricao: string;
  /** Some do seletor enquanto não houver URL ou ID. */
  habilitado: boolean;
  youtubeChannelId?: string;
  /** Usa o vídeo mais recente do feed Atom cujo título indica transmissão. */
  usarLiveDetectada?: boolean;
  /** Trechos, sem acento, para casar o título da live com este canal. */
  tituloContem?: string[];
  /** Último ID confirmado. Só entra na tela se a detecção falhar, com aviso. */
  videoIdFallback?: string;
  videoUrl?: string;
}

export const channels: ChannelConfig[] = [
  {
    id: "omercado",
    numero: 1,
    nome: "O Mercado TV",
    descricao: "Transmissão principal do canal @OMercadoTV.",
    habilitado: true,
    youtubeChannelId: "UCbtfOP488HF3TZtYUhJSXIw",
    usarLiveDetectada: true,
    videoIdFallback: "m7zcRfHuxyI",
  },
  {
    id: "bitcoin",
    numero: 2,
    nome: "Bitcoin ao Vivo",
    descricao:
      "URL ainda não definida. O canal fica oculto até o campo videoUrl ou videoIdFallback ser preenchido.",
    habilitado: false,
    videoUrl: "",
  },
  {
    id: "petroleo",
    numero: 3,
    nome: "Petróleo ao Vivo",
    descricao: "Petróleo (BRENT) ao vivo 24/7.",
    habilitado: true,
    youtubeChannelId: "UCbtfOP488HF3TZtYUhJSXIw",
    usarLiveDetectada: true,
    tituloContem: ["petroleo", "brent"],
    videoIdFallback: "m7zcRfHuxyI",
  },
];

export const liveFeedUrl =
  "https://www.youtube.com/feeds/videos.xml?channel_id=UCbtfOP488HF3TZtYUhJSXIw";

export function canaisHabilitados(): ChannelConfig[] {
  return channels.filter(
    (canal) =>
      canal.habilitado &&
      (canal.usarLiveDetectada || canal.videoIdFallback || canal.videoUrl),
  );
}
