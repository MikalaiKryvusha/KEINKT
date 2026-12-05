import assert from 'node:assert/strict';
import test from 'node:test';
import { colorBalance, cropGeometry, dimensions, encodeBmp, luminance, prepareTone, suggestTone } from '../processing.mjs';

test('centered zero-angle crop keeps the full matching frame', () => {
  for (const orientation of ['wide', 'tall']) {
    const [width, height] = dimensions(orientation);
    const crop = cropGeometry(width, height, { orientation, angle: 0, zoom: 100, x: .5, y: .5 });
    assert.ok(Math.abs(crop.cropWidth - width) < 1e-8);
    assert.ok(Math.abs(crop.cropHeight - height) < 1e-8);
    assert.equal(crop.centerX, width / 2);
    assert.equal(crop.centerY, height / 2);
  }
});

test('a rotated crop stays inside the source at the pan and zoom limits', () => {
  for (const [width, height] of [[1448, 1086], [963, 1633]]) {
    for (const orientation of ['wide', 'tall']) {
      for (const angle of [-10, -2.7, 0, 3.1, 10]) {
        for (const zoom of [100, 190]) {
          for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
            const crop = cropGeometry(width, height, { orientation, angle, zoom, x, y });
            for (const horizontal of [-1, 1]) {
              for (const vertical of [-1, 1]) {
                const dx = horizontal * crop.cropWidth / 2;
                const dy = vertical * crop.cropHeight / 2;
                const sourceX = crop.centerX + crop.cos * dx + crop.sin * dy;
                const sourceY = crop.centerY - crop.sin * dx + crop.cos * dy;
                assert.ok(sourceX >= -1e-8 && sourceX <= width + 1e-8);
                assert.ok(sourceY >= -1e-8 && sourceY <= height + 1e-8);
              }
            }
          }
        }
      }
    }
  }
});

test('the 24-bit BMP header and padded bottom-up rows match the expected bytes', () => {
  const bytes = encodeBmp(Uint8Array.of(7, 19, 42, 75, 120, 230), 3, 2);
  const view = new DataView(bytes.buffer);
  assert.equal(view.getUint16(0, true), 0x4d42);
  assert.equal(view.getUint32(2, true), 78);
  assert.equal(view.getUint32(10, true), 54);
  assert.equal(view.getUint32(14, true), 40);
  assert.equal(view.getInt32(18, true), 3);
  assert.equal(view.getInt32(22, true), 2);
  assert.equal(view.getUint16(26, true), 1);
  assert.equal(view.getUint16(28, true), 24);
  assert.equal(view.getUint32(30, true), 0);
  assert.equal(view.getUint32(34, true), 24);
  assert.deepEqual([...bytes.slice(54)], [
    75, 75, 75, 120, 120, 120, 230, 230, 230, 0, 0, 0,
    7, 7, 7, 19, 19, 19, 42, 42, 42, 0, 0, 0
  ]);
  assert.throws(() => encodeBmp(Uint8Array.of(1), 2, 1), /pixel data/);
});

function swatches(...tones) {
  return Uint8Array.from(tones.flatMap(tone => Array(20).fill(tone)));
}

test('tone recommendations cover narrow, dark, bright and balanced distributions', () => {
  assert.equal(suggestTone(swatches(95, 110, 125)), 'contrast');
  assert.equal(suggestTone(swatches(20, 80, 190)), 'shadows');
  assert.equal(suggestTone(swatches(80, 170, 245)), 'lights');
  assert.equal(suggestTone(swatches(46, 125, 216)), 'neutral');
});

test('a near-neutral color cast is corrected before grayscale and saturated colors are ignored', () => {
  const warm = Uint8ClampedArray.of(166, 145, 128, 255, 136, 115, 98, 255, 255, 0, 0, 255);
  const balance = colorBalance(warm);
  assert.ok(balance[0] < 1 && balance[2] > 1);
  assert.notDeepEqual(luminance(warm, balance), luminance(warm));
  assert.equal(suggestTone(swatches(46, 125, 216), balance), 'balance');
  assert.equal(colorBalance(Uint8ClampedArray.of(255, 0, 0, 255)), null);
});

test('the real tone transforms preserve endpoints and change the intended range', () => {
  const gray = Uint8Array.of(0, 15, 75, 155, 209, 250, 255);
  assert.deepEqual(prepareTone(gray, 7, 1, 'neutral'), gray);
  assert.ok(prepareTone(gray, 7, 1, 'shadows')[1] > gray[1]);
  assert.ok(prepareTone(gray, 7, 1, 'lights')[4] < gray[4]);
  assert.deepEqual([...luminance(Uint8Array.of(255, 0, 0, 255, 0, 255, 0, 255))], [76, 150]);
  const results = prepareTone(gray, 7, 1, 'kccp');
  assert.equal(results[0], 0);
  assert.equal(results.at(-1), 255);
  assert.notDeepEqual(results, gray);
  assert.deepEqual(results, prepareTone(gray, 7, 1, 'kccp'));
});

test('KCCP Krinik adapts an identical midtone to the overall crop', () => {
  const width = 400;
  const height = 400;
  const center = 200 * width + 200;
  function withSurround(tone) {
    const image = new Uint8Array(width * height).fill(tone);
    for (let y = 75; y < 325; y++) image.fill(120, y * width + 75, y * width + 325);
    image.fill(0, 0, 1000);
    image.fill(255, image.length - 1000);
    return image;
  }
  // Both crops share endpoints and the center's entire blur neighborhood.
  const dark = prepareTone(withSurround(24), width, height, 'kccp');
  const bright = prepareTone(withSurround(230), width, height, 'kccp');
  assert.ok(dark[center] >= bright[center] + 10, 'the dark crop should retain a brighter middle tone');
  for (const result of [dark, bright]) {
    assert.equal(result[0], 0);
    assert.equal(result.at(-1), 255);
  }
});
