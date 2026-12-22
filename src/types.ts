export type TemplatePack = 'launch' | 'compute' | 'stage' | 'pulse';

export interface SceneMeta {
  id: string;
  title: string;
  width: number;
  height: number;
  fps: number;
  duration: number;
  keyframes: number[];
  pack?: TemplatePack;
}

export interface TemplateManifest {
  id: string;
  pack: TemplatePack;
  title: string;
  description: string;
  aspect: '16:9' | '9:16' | '1:1';
  width: number;
  height: number;
  fps: number;
  duration: number;
  tags: string[];
}

export interface LintIssue {
  severity: 'error' | 'warning';
  code:
    | 'INVALID_META'
    | 'MISSING_SEEK'
    | 'RUNTIME_ERROR'
    | 'FORBIDDEN_CSS_TRANSITION'
    | 'FORBIDDEN_CSS_ANIMATION'
    | 'TEXT_OVERFLOW'
    | 'TEXT_OVERLAP';
  timestamp?: number;
  message: string;
  selector?: string;
}

export interface LintReport {
  ok: boolean;
  scenePath: string;
  meta: SceneMeta | null;
  checkedTimestamps: number[];
  errors: LintIssue[];
  warnings: LintIssue[];
}

export interface DoctorCheck {
  name: string;
  ok: boolean;
  /** Nice to have: only `render --exact` and `mix` need it. */
  optional?: boolean;
  detail: string;
}

export interface DoctorReport {
  ok: boolean;
  checks: DoctorCheck[];
}

export interface VerifyReport {
  ok: boolean;
  filePath: string;
  sha256: string;
  bytes: number;
  width: number;
  height: number;
  codec: string;
  fps: number;
  duration: number;
  hasAudio: boolean;
  /** quick: encoded by Chrome. exact: lossless stills encoded by x264. */
  mode?: 'quick' | 'exact';
  issues: string[];
}
