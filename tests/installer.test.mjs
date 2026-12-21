import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';

test('the CLI entry points run through a linked skill directory', {skip: process.platform === 'win32'}, t => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'studio-install-'));
  t.after(() => fs.rmSync(temp, {recursive:true, force:true}));
  const skill = path.join(temp, 'site-studio');
  fs.symlinkSync(fileURLToPath(new URL('../site-studio', import.meta.url)), skill, 'dir');
  for (const name of ['studio', 'agent']) {
    const result = spawnSync(process.execPath, [path.join(skill, 'scripts', name + '.mjs')], {encoding:'utf8',timeout:6000});
    assert.match(result.stderr + result.stdout, new RegExp(name + '\\.mjs'));
  }
});
