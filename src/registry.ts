import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TemplateManifest, TemplatePack } from './types.js';

export const PKG_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const TEMPLATES_DIR = path.join(PKG_ROOT, 'templates');
const RUNTIME_DIR = path.join(PKG_ROOT, 'runtime');
const SCORES_DIR = path.join(PKG_ROOT, 'audio', 'scores');

const PACKS: TemplatePack[] = ['launch', 'compute', 'stage', 'pulse'];

export interface RegisteredTemplate extends TemplateManifest {
  dirPath: string;
  entryHtml: string;
}

export function listTemplates(): RegisteredTemplate[] {
  const found: RegisteredTemplate[] = [];
  if (!fs.existsSync(TEMPLATES_DIR)) return found;

  for (const pack of PACKS) {
    const packDir = path.join(TEMPLATES_DIR, pack);
    if (!fs.existsSync(packDir)) continue;
    const entries = fs.readdirSync(packDir, { withFileTypes: true });
    for (const ent of entries) {
      if (!ent.isDirectory()) continue;
      const tDir = path.join(packDir, ent.name);
      const manifestPath = path.join(tDir, 'template.json');
      const entryHtml = path.join(tDir, 'index.html');
      if (!fs.existsSync(manifestPath) || !fs.existsSync(entryHtml)) continue;
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as TemplateManifest;
      found.push({
        ...manifest,
        dirPath: tDir,
        entryHtml
      });
    }
  }
  return found;
}

export function findTemplate(id: string): RegisteredTemplate | null {
  return listTemplates().find((t) => t.id === id) || null;
}

function copyDirRecursive(src: string, dest: string): void {
  fs.mkdirSync(dest, { recursive: true });
  for (const item of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, item.name);
    const d = path.join(dest, item.name);
    if (item.isDirectory()) {
      copyDirRecursive(s, d);
    } else {
      fs.copyFileSync(s, d);
    }
  }
}

export interface InitTemplateResult {
  template: TemplateManifest;
  targetDir: string;
  entryHtml: string;
  scorePath?: string;
}

/**
 * Copies a template + self-contained runtime/ directory (+ editable score.json when available)
 * into user's project (`shadcn/ui` style).
 */
export function initTemplate(templateId: string, targetDirArg?: string): InitTemplateResult {
  const tpl = findTemplate(templateId);
  if (!tpl) {
    const available = listTemplates()
      .map((t) => t.id)
      .join(', ');
    throw new Error(`Unknown template "${templateId}". Available: ${available || 'none'}`);
  }

  const targetDir = path.resolve(targetDirArg || `./${tpl.id}`);
  if (fs.existsSync(targetDir) && fs.readdirSync(targetDir).length > 0) {
    throw new Error(`Target directory already exists and is not empty: ${targetDir}`);
  }

  copyDirRecursive(tpl.dirPath, targetDir);
  copyDirRecursive(RUNTIME_DIR, path.join(targetDir, 'runtime'));

  // The files are ES modules whatever the project around them says ("npm init" now writes "commonjs").
  fs.writeFileSync(
    path.join(targetDir, 'package.json'),
    JSON.stringify({ private: true, type: 'module' }, null, 2) + '\n'
  );

  let scorePath: string | undefined;
  const bundledScore = path.join(SCORES_DIR, `${tpl.id}.json`);
  const targetScore = path.join(targetDir, 'score.json');
  if (fs.existsSync(bundledScore) && !fs.existsSync(targetScore)) {
    fs.copyFileSync(bundledScore, targetScore);
    scorePath = targetScore;
  }

  // Rewrite any ../../../runtime/ relative paths to local ./runtime/ so copied folder is 100% standalone
  for (const fileName of fs.readdirSync(targetDir)) {
    if (!/\.(html|js|mjs)$/.test(fileName)) continue;
    const fp = path.join(targetDir, fileName);
    if (!fs.statSync(fp).isFile()) continue;
    const content = fs.readFileSync(fp, 'utf8');
    const updated = content.replace(/(?:\.\.\/)+runtime\//g, './runtime/');
    if (updated !== content) {
      fs.writeFileSync(fp, updated, 'utf8');
    }
  }

  return {
    template: tpl,
    targetDir,
    entryHtml: path.join(targetDir, 'index.html'),
    scorePath
  };
}
