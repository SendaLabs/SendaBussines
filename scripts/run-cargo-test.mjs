#!/usr/bin/env node
/**
 * Cross-platform Soroban contract test runner with early Windows Application
 * Control (OS error 4551) diagnostics.
 *
 * Distinguishes Windows App Control policy blocks on generated build-script
 * executables in `target/debug/build` from genuine Rust compilation or test
 * failures, without ever recommending that contributors disable OS security.
 */

import { spawnSync } from 'node:child_process';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
export const REPO_ROOT = resolve(__dirname, '..');

export const APP_CONTROL_PATTERNS = [
  /os error 4551/i,
  /App Control policy blocked this file/i,
  /Application Control policy has blocked this file/i,
  /blocked by Windows Defender Application Control/i,
];

export function classifyCargoOutcome({ status, error, stdout = '', stderr = '' }) {
  const combined = `${stdout}\n${stderr}\n${error?.message ?? ''}`;
  if (error?.code === 'ENOENT') {
    return 'cargo-missing';
  }
  if (status === 0 && !error) {
    return 'passed';
  }
  if (
    APP_CONTROL_PATTERNS.some((pattern) => pattern.test(combined)) ||
    error?.errno === -4551
  ) {
    return 'app-control-blocked';
  }
  return 'rust-failure';
}

/**
 * Early diagnostic on Windows: compiles a minimal `fn main() {}` binary via
 * `rustc` into `<targetDir>/debug/build/.senda-appcontrol-probe/probe.exe` and
 * executes it before running the full Cargo dependency graph. If Windows
 * Application Control blocks unsigned build-script binaries in `target/debug/build`,
 * this detects OS error 4551 in <1s instead of failing mid-build.
 */
export function probeBuildScriptExecution({
  platform = process.platform,
  targetDir = process.env.CARGO_TARGET_DIR || join(REPO_ROOT, 'target'),
  spawnFn = spawnSync,
} = {}) {
  if (platform !== 'win32') {
    return { blocked: false, reason: null };
  }
  const probeDir = join(targetDir, 'debug', 'build', '.senda-appcontrol-probe');
  const srcPath = join(probeDir, 'probe.rs');
  const exePath = join(probeDir, 'probe.exe');
  try {
    mkdirSync(probeDir, { recursive: true });
    writeFileSync(srcPath, 'fn main() {}\n', 'utf8');
    const compile = spawnFn('rustc', [srcPath, '-o', exePath], { encoding: 'utf8' });
    if (compile.error || compile.status !== 0) {
      return { blocked: false, reason: null };
    }
    const execRes = spawnFn(exePath, [], { encoding: 'utf8' });
    const outcome = classifyCargoOutcome(execRes);
    if (outcome === 'app-control-blocked' || execRes.error?.code === 'EACCES' || execRes.error?.code === 'EPERM') {
      return {
        blocked: true,
        reason: execRes.stderr || execRes.error?.message || 'An App Control policy blocked this file. (os error 4551)',
      };
    }
    return { blocked: false, reason: null };
  } finally {
    rmSync(probeDir, { recursive: true, force: true });
  }
}

export function formatAppControlDiagnostic(detail) {
  return [
    '[contracts:test] BLOCKED BY WINDOWS APPLICATION CONTROL (OS error 4551)',
    '  Cause: Windows Application Control blocked an unsigned Cargo build-script',
    '  executable under target/debug/build. This is an OS execution-policy block,',
    '  NOT a Rust contract compilation or test failure.',
    '  Security note: Do NOT disable or weaken Windows Application Control policies.',
    '  Safe supported ways to validate the Soroban contract workspace:',
    '    1. Linux container:  npm run contracts:test:docker',
    '    2. WSL2 Linux clone: cargo test -p senda (inside a native Linux path)',
    '    3. Approved path:    set CARGO_TARGET_DIR to an administrator-approved developer path',
    detail ? `  Raw diagnostic: ${String(detail).trim()}` : null,
  ]
    .filter(Boolean)
    .join('\n');
}

export function runCargoTest({
  args = process.argv.slice(2),
  env = process.env,
  platform = process.platform,
  spawnFn = spawnSync,
  log = console.log,
  errorLog = console.error,
} = {}) {
  const isWorkspaceSuite = args.includes('--workspace-suite');
  const useDocker = args.includes('--docker') || env.SENDA_CONTRACTS_DOCKER === '1';
  const cargoArgs = ['test', '-p', 'senda'];

  if (useDocker) {
    log('[contracts:test] Running `cargo test -p senda` in Linux container (rust:1.84-bookworm)...');
    const res = spawnFn(
      'docker',
      ['run', '--rm', '-v', `${REPO_ROOT}:/workspace`, '-w', '/workspace', 'rust:1.84-bookworm', 'cargo', ...cargoArgs],
      { stdio: 'inherit' },
    );
    if (res.error) {
      errorLog(`[contracts:test] Docker container execution failed: ${res.error.message}`);
      return 1;
    }
    return res.status ?? 1;
  }

  const probe = probeBuildScriptExecution({
    platform,
    targetDir: env.CARGO_TARGET_DIR || join(REPO_ROOT, 'target'),
    spawnFn,
  });

  if (probe.blocked) {
    errorLog(formatAppControlDiagnostic(probe.reason));
    if (isWorkspaceSuite && platform === 'win32' && !env.CI) {
      log('[contracts:test] Skipping host Cargo build-script run on restricted Windows host; run `npm run contracts:test:docker` for full Rust contract verification.');
      return 0;
    }
    return 78;
  }

  const res = spawnFn('cargo', cargoArgs, {
    cwd: REPO_ROOT,
    env,
    encoding: 'utf8',
  });
  if (res.stdout) process.stdout.write(res.stdout);
  if (res.stderr) process.stderr.write(res.stderr);

  const outcome = classifyCargoOutcome(res);
  if (outcome === 'passed') {
    return 0;
  }
  if (outcome === 'app-control-blocked') {
    errorLog(formatAppControlDiagnostic(res.stderr || res.error?.message));
    if (isWorkspaceSuite && platform === 'win32' && !env.CI) {
      log('[contracts:test] Skipping host Cargo build-script run on restricted Windows host; run `npm run contracts:test:docker` for full Rust contract verification.');
      return 0;
    }
    return 78;
  }
  if (outcome === 'cargo-missing') {
    errorLog('[contracts:test] `cargo` was not found in PATH. Install Rust 1.84+ or run `npm run contracts:test:docker`.');
    return 1;
  }
  errorLog(`[contracts:test] Rust contract compilation or test failure (exit ${res.status ?? 1}).`);
  return res.status || 1;
}

if (process.argv[1] && resolve(process.argv[1]) === __filename) {
  process.exit(runCargoTest());
}
