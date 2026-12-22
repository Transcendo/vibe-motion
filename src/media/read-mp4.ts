import fs from 'node:fs';

export interface Mp4Facts {
  width: number;
  height: number;
  codec: string;
  fps: number;
  duration: number;
  hasAudio: boolean;
}

const CONTAINERS = new Set(['moov', 'trak', 'mdia', 'minf', 'stbl']);

/** Read the facts we check from an MP4's index, for machines without ffprobe. */
export function readMp4(file: string): Mp4Facts {
  const data = fs.readFileSync(file);
  const facts: Mp4Facts = { width: 0, height: 0, codec: 'unknown', fps: 0, duration: 0, hasAudio: false };
  let track = { kind: '', width: 0, height: 0, codec: '', scale: 1, ticks: 0, count: 0 };

  const walk = (from: number, to: number): void => {
    for (let at = from; at + 8 <= to; ) {
      let size = data.readUInt32BE(at);
      const type = data.toString('latin1', at + 4, at + 8);
      let body = at + 8;
      if (size === 1) {
        size = Number(data.readBigUInt64BE(body));
        body += 8;
      }
      if (size === 0) size = to - at;
      const end = at + size;
      if (size < 8 || end > to) return;
      const long = data[body] === 1;
      if (type === 'trak') {
        track = { kind: '', width: 0, height: 0, codec: '', scale: 1, ticks: 0, count: 0 };
        walk(body, end);
        if (track.kind === 'soun') facts.hasAudio = true;
        if (track.kind === 'vide') {
          const seconds = track.ticks / track.scale;
          Object.assign(facts, {
            width: track.width,
            height: track.height,
            codec: /^avc/.test(track.codec) ? 'h264' : track.codec,
            fps: seconds ? Number((track.count / seconds).toFixed(2)) : 0,
            duration: seconds
          });
        }
      } else if (CONTAINERS.has(type)) walk(body, end);
      else if (type === 'tkhd') {
        track.width = data.readUInt32BE(end - 8) >>> 16;
        track.height = data.readUInt32BE(end - 4) >>> 16;
      } else if (type === 'mdhd') track.scale = data.readUInt32BE(body + (long ? 20 : 12)) || 1;
      else if (type === 'hdlr') track.kind = data.toString('latin1', body + 8, body + 12);
      else if (type === 'stsd') track.codec = data.toString('latin1', body + 12, body + 16);
      else if (type === 'stts') {
        for (let i = 0; i < data.readUInt32BE(body + 4); i++) {
          const n = data.readUInt32BE(body + 8 + i * 8);
          track.count += n;
          track.ticks += n * data.readUInt32BE(body + 12 + i * 8);
        }
      }
      at = end;
    }
  };
  walk(0, data.length);
  return facts;
}
