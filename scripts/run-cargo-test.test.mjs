import test from 'node:test';
import assert from 'node:assert/strict';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  classifyCargoOutcome,
  formatAppControlDiagnostic,
  probeBuildScriptExecution,
  runCargoTest,
} from './run-cargo-test.mjs';

test('classifyCargoOutcome distinguishes OS error 4551 from Rust source failures', () => {
  assert.equal(classifyCargoOutcome({ status: 0, stdout: 'test result: ok.' }), 'passed');
  assert.equal(
    classifyCargoOutcome({
      status: 101,
      stderr: 'error: failed to run custom build command for `serde_json`\nCaused by: An App Control policy blocked this file. (os error 4551)',
    }),
    'app-control-blocked',
  );
  assert.equal(
    classifyCargoOutcome({
      status: 101,
      stderr: 'error[E0425]: cannot find value `missing_symbol` in this scope',
    }),
    'rust-failure',
  );
  assert.equal(
    classifyCargoOutcome({ status: null, error: Object.assign(new Error('spawn cargo ENOENT'), { code: 'ENOENT' }) }),
    'cargo-missing',
  );
});

test('probeBuildScriptExecution detects blocked build-script binaries early on Windows', () => {
  const targetDir = join(tmpdir(), `senda-probe-${process.pid}`);
  const res = probeBuildScriptExecution({
    platform: 'win32',
    targetDir,
    spawnFn: (cmd) => {
      if (cmd === 'rustc') return { status: 0, stdout: '', stderr: '' };
      return { status: 1, stdout: '', stderr: 'An App Control policy blocked this file. (os error 4551)' };
    },
  });
  assert.equal(res.blocked, true);
  assert.match(res.reason, /4551/);
});

test('runCargoTest allows npm test workspace suite to complete on restricted Windows while failing CI and real Rust errors', () => {
  const logs = [];
  const errors = [];
  const blockedSpawn = (cmd) => {
    if (cmd === 'rustc') return { status: 0, stdout: '', stderr: '' };
    return { status: 101, stdout: '', stderr: 'An App Control policy blocked this file. (os error 4551)' };
  };

  const wsCode = runCargoTest({
    args: ['--workspace-suite'],
    env: {},
    platform: 'win32',
    spawnFn: blockedSpawn,
    log: (m) => logs.push(m),
    errorLog: (m) => errors.push(m),
  });
  assert.equal(wsCode, 0);
  assert.match(errors[0], /BLOCKED BY WINDOWS APPLICATION CONTROL \(OS error 4551\)/);
  assert.match(errors[0], /Do NOT disable or weaken Windows Application Control/);

  const directCode = runCargoTest({
    args: [],
    env: {},
    platform: 'win32',
    spawnFn: blockedSpawn,
    log: () => {},
    errorLog: () => {},
  });
  assert.equal(directCode, 78);

  const rustErrErrors = [];
  const rustErrCode = runCargoTest({
    args: ['--workspace-suite'],
    env: {},
    platform: 'linux',
    spawnFn: () => ({ status: 101, stdout: '', stderr: 'assertion `left == right` failed in contracts/senda/src/test.rs' }),
    log: () => {},
    errorLog: (m) => rustErrErrors.push(m),
  });
  assert.equal(rustErrCode, 101);
  assert.match(rustErrErrors[0], /Rust contract compilation or test failure/);
});

test('formatAppControlDiagnostic documents safe container and WSL2 options without weakening security', () => {
  const msg = formatAppControlDiagnostic('os error 4551');
  assert.match(msg, /contracts:test:docker/);
  assert.doesNotMatch(msg, /disable.*policy|turn off.*defender/i);
});
