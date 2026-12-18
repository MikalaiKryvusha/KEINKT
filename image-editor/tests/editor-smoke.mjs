import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ offline: true, locale: 'en-US', viewport: { width: 1440, height: 900 } });
  const pageErrors = [];
  page.on('pageerror', error => pageErrors.push(error.message));
  await page.addInitScript(() => {
    let cancelOnce = true;
    let failOnce = true;
    window.showDirectoryPicker = async options => {
      if (options.mode !== 'readwrite') throw new Error('Expected write access');
      if (cancelOnce) {
        cancelOnce = false;
        throw new DOMException('Test cancelled', 'AbortError');
      }
      const directory = await navigator.storage.getDirectory();
      const sentinel = await directory.getFileHandle('repeated.bmp', { create: true });
      const writer = await sentinel.createWritable();
      await writer.write('keep');
      await writer.close();
      return {
        name: 'Test output',
        keys: () => directory.keys(),
        async getFileHandle(name, options) {
          if (failOnce && name === 'repeated (3).bmp') {
            failOnce = false;
            throw new DOMException('Test write failure', 'NotAllowedError');
          }
          return directory.getFileHandle(name, options);
        }
      };
    };
  });

  const index = new URL('../index.html', import.meta.url);
  await page.goto(index.href);
  assert.equal(await page.locator('html').getAttribute('data-theme'), 'dark');
  assert.equal(await page.locator('html').getAttribute('lang'), 'en');
  assert.equal(await page.locator('.card').count(), 0);

  // Use a loopback origin for OPFS. The standalone document still comes from disk with networking disabled.
  const html = await readFile(index, 'utf8');
  const testUrl = 'http://127.0.0.1:48231/image-editor/';
  await page.route(testUrl, route => route.fulfill({ body: html, contentType: 'text/html; charset=utf-8' }));
  await page.goto(testUrl);

  const payloads = await page.evaluate(() => ['image/png', 'image/jpeg'].map(type => {
    const canvas = document.createElement('canvas');
    const width = 160, height = 96;
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, '#111');
    gradient.addColorStop(1, '#eee');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#ee436c';
    ctx.fillRect(width / 4, height / 3, 18, 19);
    return canvas.toDataURL(type).split(',')[1];
  }));
  const jpeg = Buffer.from(payloads[1], 'base64');
  // EXIF Orientation 6 turns this landscape JPEG into a portrait after decoding.
  const exif = Buffer.from('ffe1002245786966000049492a0008000000010012010300010000000600000000000000', 'hex');
  const portraitJpeg = Buffer.concat([jpeg.subarray(0, 2), exif, jpeg.subarray(2)]);
  // Reference chart for KCCP tools/sleep_image.py chart.png out --recipe5.
  const chart = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 1000;
    canvas.height = 600;
    const ctx = canvas.getContext('2d');
    const pixels = ctx.createImageData(1000, 600);
    for (let y = 0; y < 600; y++) for (let x = 0; x < 1000; x++) {
      const i = 4 * (1000 * y + x);
      pixels.data[i] = x & 255;
      pixels.data[i + 1] = y & 255;
      pixels.data[i + 2] = (x ^ y) & 255;
      pixels.data[i + 3] = 255;
    }
    ctx.putImageData(pixels, 0, 0);
    return canvas.toDataURL().split(',')[1];
  });
  const files = [
    { name: 'repeated.png', mimeType: 'image/png', buffer: Buffer.from(payloads[0], 'base64') },
    { name: 'repeated.jpg', mimeType: 'image/jpeg', buffer: portraitJpeg },
    { name: 'different.png', mimeType: 'image/png', buffer: Buffer.from(chart, 'base64') },
    { name: 'broken.png', mimeType: 'image/png', buffer: Buffer.from('not PNG') }
  ];
  const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.locator('.add-card').click()]);
  await chooser.setFiles(files);
  await page.waitForFunction(() => document.querySelectorAll('.card').length === 3);
  await page.locator('#error').waitFor();

  for (const [index, degrees] of [[0, 3.4], [1, -6.2], [2, 0]]) {
    await page.locator('.card').nth(index).locator('.actions button').first().click();
    await page.locator('#view-crop').waitFor();
    await page.locator('#angle').evaluate((input, value) => {
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }, degrees);
    await page.locator('#apply-crop').click();
    await page.locator('#view-tone').waitFor();
    assert.deepEqual(await page.locator('[data-recipe]').evaluateAll(nodes => nodes.map(n => n.dataset.recipe)), ['kccp', 'auto']);
    const firstFilter = page.locator('#recipe-choices button').first();
    assert.equal(await firstFilter.getAttribute('data-recipe'), 'kccp');
    assert.equal(await firstFilter.getAttribute('aria-pressed'), 'true');
    assert.equal(await firstFilter.locator('strong').textContent(), 'KCCP Krinik');
    if (index === 0) await page.locator('[data-recipe=auto]').click();
    await page.locator('#apply-tone').click();
    await page.locator('#view-gallery').waitFor();
  }

  await page.locator('.card').first().locator('.actions button').first().click();
  await page.locator('#view-crop').waitFor();
  assert.equal(await page.locator('#angle').inputValue(), '3.4');
  await page.selectOption('#theme-select', 'light');
  await page.selectOption('#lang-select', 'ru');
  assert.equal(await page.locator('#angle').inputValue(), '3.4');
  await page.selectOption('#lang-select', 'en');
  await page.locator('#view-crop .back').click();
  await page.locator('#view-gallery').waitFor();
  await page.locator('.card').first().locator('.actions button').nth(1).click();
  await page.locator('#view-tone').waitFor();
  assert.equal(await page.locator('#preview').evaluate(el => el.width), 800);
  assert.equal(await page.locator('[data-recipe=auto]').getAttribute('aria-pressed'), 'true');
  await page.locator('#apply-tone').click();
  await page.locator('#view-gallery').waitFor();
  await page.locator('.card').nth(2).locator('.actions button').nth(1).click();
  await page.locator('#view-tone').waitFor();
  assert.equal(await page.locator('[data-recipe=kccp]').getAttribute('aria-pressed'), 'true');
  await page.locator('#apply-tone').click();
  await page.locator('#view-gallery').waitFor();

  await page.locator('#to-batch').click();
  await page.locator('#view-batch').waitFor();
  await page.locator('#pick-folder').click();
  assert.equal(await page.locator('#run').isDisabled(), true);
  await page.locator('#pick-folder').click();
  await page.getByText('Test output', { exact: true }).waitFor();
  await page.locator('#run').click();
  await page.getByText('Could not save', { exact: true }).waitFor();
  await page.locator('#run').click();
  await page.getByText('Saved 3 photos · folder “Test output”', { exact: true }).waitFor();

  const output = await page.evaluate(async () => {
    const directory = await navigator.storage.getDirectory();
    const sentinel = await (await directory.getFileHandle('repeated.bmp')).getFile();
    const files = [];
    for (const name of ['repeated (2).bmp', 'repeated (3).bmp', 'different.bmp']) {
      const file = await (await directory.getFileHandle(name)).getFile();
      const view = new DataView(await file.arrayBuffer());
      files.push([view.getUint16(0, true), view.getInt32(18, true), view.getInt32(22, true), view.getUint16(28, true)]);
    }
    return { previous: await sentinel.text(), files };
  });
  assert.deepEqual(output, { previous: 'keep', files: [[0x4d42, 800, 480, 24], [0x4d42, 480, 800, 24], [0x4d42, 800, 480, 24]] });
  // Ignore header metadata. Compare every BGR pixel against the original converter.
  const hash = await page.evaluate(async () => {
    const directory = await navigator.storage.getDirectory();
    const file = await (await directory.getFileHandle('different.bmp')).getFile();
    const digest = await crypto.subtle.digest('SHA-256', await file.slice(54).arrayBuffer());
    return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
  });
  assert.equal(hash, '2e0725ead463e75f1d79ff0f2a59fbbd02aed5ea9a5db1ec24adad9a1ac44565');
  assert.deepEqual(pageErrors, []);
  const outputDir = process.argv[2];
  if (outputDir) {
    await mkdir(outputDir);
    for (const [source, target] of [['repeated (2).bmp', 'landscape.bmp'], ['repeated (3).bmp', 'portrait.bmp']]) {
      const bytes = await page.evaluate(async name => {
        const directory = await navigator.storage.getDirectory();
        const file = await (await directory.getFileHandle(name)).getFile();
        return [...new Uint8Array(await file.arrayBuffer())];
      }, source);
      await writeFile(join(outputDir, target), Buffer.from(bytes));
    }
  }
  console.log('Offline Chromium: PNG and EXIF-rotated JPEG import, invalid input, rotation, tones, folder cancellation, collisions and retry passed.');
} finally {
  await browser.close();
}
