/**
 * Editable content & timeline skeleton for `keynote-glass`.
 * Agents only need to edit this file to customize copy, metrics, and command CTA.
 */
export const SKELETON = {
  duration: 12,
  keyframes: [1.0, 3.2, 6.2, 8.8, 10.6, 11.6],
  eyebrow: 'OPEN-SOURCE MOTION ENGINE · MIT',
  headline: 'Deterministic 60fps Video From Pure Code.',
  subheadline: 'Zero After Effects. Zero LLM API keys. Frame-exact seek(t) capture for every Coding Agent.',
  metrics: [
    { label: 'FRAME ACCURACY', value: '100%', note: 'Pure function window.seek(t)' },
    { label: 'HARNESS SUPPORT', value: '4+', note: 'Claude · Codex · Gemini · DeepSeek' },
    { label: 'RUNTIME DEPS', value: 'Zero', note: 'Native HTML/Canvas + ffmpeg pipe' }
  ],
  command: 'npx skills add Transcendo/vibe-motion',
  footerTag: 'transcendo.github.io/vibe-motion'
};
