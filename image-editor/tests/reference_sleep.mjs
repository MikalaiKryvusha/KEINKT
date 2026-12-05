import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const [programFile, fixturesDir] = process.argv.slice(2);
if (!programFile || !fixturesDir) {
  throw new Error('Usage: node image-editor/tests/reference_sleep.mjs <simulator> <reference BMP directory>');
}
const program = resolve(programFile);
const fixtures = resolve(fixturesDir);
const scratch = mkdtempSync(join(tmpdir(), 'keinkt-sleep-reference-'));
console.log(`Simulator evidence: ${scratch}`);

function prepareCard(name, order, calibrated = false) {
  const card = join(scratch, name);
  const config = join(card, '.crosspoint');
  mkdirSync(config, { recursive: true });
  writeFileSync(join(config, 'settings.json'), JSON.stringify({
    sleepScreen: 2,
    sleepImageOrder: order,
    sleepOrientation: 4,
    panelCalPictures: calibrated,
    sleepSettledRedraw: 0,
    shortPwrBtn: 1,
    frontlightOn: 0,
    language: 'EN'
  }));
  if (calibrated) {
    const curve = Array.from({ length: 256 }, (_, i) => Math.round(i * i / 255));
    writeFileSync(join(config, 'panel_curve.txt'), curve.join('\n') + '\n');
  }
  return card;
}

function observe(name, card, path, width, height, calibrated = false) {
  const shot = join(scratch, name + '.bmp').replaceAll('\\', '/');
  const result = spawnSync(program, {
    cwd: scratch,
    env: {
      ...process.env,
      SDL_VIDEODRIVER: 'dummy',
      SDL_RENDER_DRIVER: 'software',
      CROSSPOINT_SIM_SD: card,
      CROSSPOINT_SIM_INPUT_SCRIPT: '2200:POWER:320;4500:QUIT',
      CROSSPOINT_SIM_SCREENSHOTS: '3800:' + shot
    },
    encoding: 'utf8',
    timeout: 15_000,
    windowsHide: true
  });
  const report = result.stdout + '\n' + result.stderr;
  writeFileSync(join(scratch, name + '.log'), report);
  const dimensions = `bitmap ${width} x ${height}, screen ${width} x ${height}`;
  if (result.error || result.status !== 0 || !report.includes('Loading: ' + path) || !report.includes(dimensions)) {
    throw new Error(`${name}: expected ${path} at ${dimensions} (see simulator log)`, { cause: result.error });
  }
  if (calibrated && !report.includes('Curve loaded from /.crosspoint/panel_curve.txt')) {
    throw new Error(`${name}: the simulator did not load the picture curve (see simulator log)`);
  }
  const digest = createHash('sha256').update(readFileSync(shot)).digest('hex');
  console.log(`${name}: ${path}, ${width}×${height}, capture SHA-256 ${digest}`);
  return digest;
}

const single = prepareCard('single-card', 2);
copyFileSync(join(fixtures, 'landscape.bmp'), join(single, 'sleep.bmp'));
const uncorrected = observe('single-landscape', single, '/sleep.bmp', 800, 480);

const calibrated = prepareCard('calibrated-card', 2, true);
copyFileSync(join(fixtures, 'landscape.bmp'), join(calibrated, 'sleep.bmp'));
const corrected = observe('single-calibrated', calibrated, '/sleep.bmp', 800, 480, true);
if (uncorrected === corrected) throw new Error('The active picture curve produced an identical capture');

const sequential = prepareCard('sequential-card', 1);
const folder = join(sequential, 'sleep');
mkdirSync(folder);
copyFileSync(join(fixtures, 'landscape.bmp'), join(folder, '01-landscape.bmp'));
copyFileSync(join(fixtures, 'portrait.bmp'), join(folder, '02-portrait.bmp'));
observe('sequential-first', sequential, '/sleep/01-landscape.bmp', 800, 480);
observe('sequential-second', sequential, '/sleep/02-portrait.bmp', 480, 800);
