export const SKELETON = {
  duration: 10,
  keyframes: [0.9, 2.6, 4.8, 7.0, 8.8, 9.6],
  windowTitle: 'zsh — ~/projects/demo-video (1920x1080 @ 60fps)',
  command: 'npx vibe-motion render ./scene/index.html -o launch.mp4',
  logs: [
    { at: 2.3, status: '[OK]', color: '#38bdf8', text: 'Verified deterministic window.seek(t) contract (0 CSS transitions)' },
    { at: 3.6, status: '[OK]', color: '#38bdf8', text: 'DOM bounding-box lint passed across 8 keyframe timestamps' },
    { at: 5.0, status: '[60fps]', color: '#a78bfa', text: 'Piped 600 frame-exact PNGs via Chrome CDP -> ffmpeg libx264' },
    { at: 6.6, status: '[DONE]', color: '#34d399', text: 'Wrote launch.mp4 (1920x1080, bt709, +faststart, SHA-256 verified)' }
  ],
  banner: 'Ship Studio-Grade Code Video From Any Agent Harness.'
};
