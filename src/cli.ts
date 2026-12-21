#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { lintScene } from './browser/dom-lint.js';
import { runDoctor } from './browser/locate-chrome.js';
import { generateContactSheet } from './media/contact-sheet.js';
import { renderSceneVideo } from './media/render-video.js';
import { verifyVideoFile } from './media/verify-output.js';
import { initTemplate, listTemplates, PKG_ROOT } from './registry.js';

function parseArgs(argv: string[]): { positional: string[]; flags: Record<string, string | boolean> } {
  const positional: string[] = [];
  const flags: Record<string, string | boolean> = {};
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('-')) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i++;
      }
    } else if (arg === '-o' && argv[i + 1]) {
      flags.out = argv[++i];
    } else if (arg === '-h') {
      flags.help = true;
    } else {
      positional.push(arg);
    }
  }
  return { positional, flags };
}

function printHelp(): void {
  console.log(`vibe-motion — video templates you copy, own and hand to your coding agent

Usage:
  vibe-motion doctor [--json]
  vibe-motion list [--json]
  vibe-motion init <template-id> [target-dir] [--json]     (also: add)
  vibe-motion lint <scene.html> [--json]
  vibe-motion sheet <scene.html> [-o out/contact-sheet.png] [--times 0.8,3.2,...] [--json]
  vibe-motion mix <score.json> -o <mix.wav> [--scene skeleton.js] [--music <id|none>] [--sfx original|soft|bold|none]
  vibe-motion render <scene.html> [-o out/video.mp4] [--preview] [--fps 60] [--from 0] [--to N] [--audio track.wav] [--json]
  vibe-motion verify <video.mp4> [--json]
  vibe-motion --version
`);
}

async function main(): Promise<void> {
  // The mixer reads its own flags, so it gets everything after `mix` untouched.
  if (process.argv[2] === 'mix') {
    const mixer = path.join(PKG_ROOT, 'audio', 'mix.mjs');
    const run = spawnSync(process.execPath, [mixer, ...process.argv.slice(3)], { stdio: 'inherit' });
    if (run.error) throw run.error;
    process.exit(run.status ?? 1);
  }

  const { positional, flags } = parseArgs(process.argv.slice(2));
  const cmd = positional[0];
  const asJson = Boolean(flags.json);

  if (flags.version) {
    console.log(JSON.parse(fs.readFileSync(path.join(PKG_ROOT, 'package.json'), 'utf8')).version);
    return;
  }

  if (!cmd || flags.help || cmd === 'help') {
    printHelp();
    return;
  }

  if (cmd === 'doctor') {
    const report = runDoctor();
    if (asJson) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      for (const c of report.checks) {
        console.log(`${c.ok ? '[OK]  ' : '[MISS]'} ${c.name.padEnd(8)} ${c.detail}`);
      }
    }
    process.exit(report.ok ? 0 : 1);
  }

  if (cmd === 'list') {
    const templates = listTemplates();
    if (asJson) {
      console.log(JSON.stringify(templates, null, 2));
    } else {
      console.log(`Available templates (${templates.length}):\n`);
      for (const t of templates) {
        console.log(
          `  ${t.id.padEnd(20)} [${t.pack}] ${t.aspect} ${t.duration}s@${t.fps}fps — ${t.description}`
        );
      }
    }
    return;
  }

  if (cmd === 'init' || cmd === 'add') {
    const templateId = positional[1];
    if (!templateId) throw new Error('Usage: vibe-motion init <template-id> [target-dir]');
    const res = initTemplate(templateId, positional[2]);
    if (asJson) {
      console.log(JSON.stringify(res, null, 2));
    } else {
      console.log(`Initialized "${res.template.id}" into ${res.targetDir}`);
      // Print the next commands in the form this one was started: npx, an installed bin, or a checkout.
      const invokedBin = path.basename(process.argv[1] || '');
      const isBin = invokedBin === 'vibe-motion' || invokedBin === 'vibe-motion.cmd';
      const self = !isBin
        ? `node ${path.relative(process.cwd(), process.argv[1]) || process.argv[1]}`
        : process.env.npm_command === 'exec'
          ? 'npx @transcendo/vibe-motion'
          : 'vibe-motion';
      const audioHint = res.scorePath
        ? `\n  Optional sound: ${self} mix ${res.scorePath} --scene ${path.join(res.targetDir, 'skeleton.js')} -o ${path.join(res.targetDir, 'out', 'mix.wav')}`
        : '';
      console.log(`Next:\n  1. Edit ${res.targetDir}/skeleton.js\n  2. Run: ${self} lint ${res.entryHtml}\n  3. Run: ${self} sheet ${res.entryHtml}\n  4. Run: ${self} render ${res.entryHtml}${audioHint}`);
    }
    return;
  }

  if (cmd === 'lint') {
    const scene = positional[1];
    if (!scene) throw new Error('Usage: vibe-motion lint <scene.html> [--json]');
    const report = await lintScene(scene);
    if (asJson) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(`${report.ok ? 'LINT OK' : 'LINT FAILED'} — ${report.scenePath}`);
      console.log(`Checked timestamps: ${report.checkedTimestamps.join('s, ')}s`);
      for (const err of report.errors) {
        console.log(`  [ERROR] ${err.code}: ${err.message}`);
      }
      for (const warn of report.warnings) {
        console.log(`  [WARN]  ${warn.code}: ${warn.message}`);
      }
    }
    process.exit(report.ok ? 0 : 1);
  }

  if (cmd === 'sheet') {
    const scene = positional[1];
    if (!scene) throw new Error('Usage: vibe-motion sheet <scene.html> [-o out/sheet.png]');
    const times =
      typeof flags.times === 'string'
        ? flags.times.split(',').map((s) => Number(s.trim()))
        : undefined;
    const res = await generateContactSheet({
      scenePath: scene,
      outPath: typeof flags.out === 'string' ? flags.out : undefined,
      times
    });
    if (asJson) {
      console.log(JSON.stringify(res, null, 2));
    } else {
      console.log(`Wrote contact sheet: ${res.sheetPath}`);
      console.log(`Keyframes (${res.timestamps.join('s, ')}s): ${res.framePaths.length} PNGs`);
    }
    return;
  }

  if (cmd === 'render') {
    const scene = positional[1];
    if (!scene) throw new Error('Usage: vibe-motion render <scene.html> [-o out/video.mp4]');
    const report = await renderSceneVideo({
      scenePath: scene,
      outPath: typeof flags.out === 'string' ? flags.out : undefined,
      preview: Boolean(flags.preview),
      fps: typeof flags.fps === 'string' ? Number(flags.fps) : undefined,
      from: typeof flags.from === 'string' ? Number(flags.from) : undefined,
      to: typeof flags.to === 'string' ? Number(flags.to) : undefined,
      audioPath: typeof flags.audio === 'string' ? flags.audio : undefined,
      quiet: asJson
    });
    if (asJson) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(
        `${report.ok ? 'RENDER OK' : 'RENDER VERIFY ISSUES'} — ${report.filePath} (${report.width}x${report.height} @ ${report.fps}fps, ${report.duration}s, ${(report.bytes / 1024).toFixed(1)} KB)`
      );
      console.log(`SHA-256: ${report.sha256}`);
      for (const issue of report.issues) console.log(`  [ISSUE] ${issue}`);
    }
    process.exit(report.ok ? 0 : 1);
  }

  if (cmd === 'verify') {
    const video = positional[1];
    if (!video) throw new Error('Usage: vibe-motion verify <video.mp4>');
    const report = verifyVideoFile(video);
    if (asJson) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      console.log(
        `${report.ok ? 'VERIFY OK' : 'VERIFY FAILED'} — ${report.filePath} (${report.codec} ${report.width}x${report.height} @ ${report.fps}fps, ${report.duration}s)`
      );
      for (const issue of report.issues) console.log(`  [ISSUE] ${issue}`);
    }
    process.exit(report.ok ? 0 : 1);
  }

  throw new Error(`Unknown command "${cmd}". Run \`vibe-motion --help\` for usage.`);
}

main().catch((err) => {
  console.error(`[vibe-motion] error: ${err instanceof Error ? err.message : String(err)}`);
  process.exit(1);
});
