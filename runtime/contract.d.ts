export interface SceneMeta {
  id: string;
  title: string;
  width: number;
  height: number;
  fps: number;
  duration: number;
  keyframes: number[];
  pack?: 'launch' | 'compute' | 'stage' | 'pulse';
}

declare global {
  interface Window {
    __SCENE_META__: SceneMeta;
    __VIBE_READY__?: boolean;
    __VIBE_ERROR__?: string;
    __CURRENT_TIME__?: number;
    seek: (t: number) => void;
  }
}
