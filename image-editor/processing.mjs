const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export function dimensions(orientation) {
  return orientation === 'tall' ? [480, 800] : [800, 480];
}

export function cropGeometry(width, height, settings) {
  const [outWidth, outHeight] = dimensions(settings.orientation);
  const ratio = outWidth / outHeight;
  const radians = clamp(settings.angle ?? 0, -10, 10) * Math.PI / 180;
  const cos = Math.cos(radians);
  const sin = Math.sin(radians);
  const span = Math.abs(sin);
  // Project the crop onto the original axes. Leave a pixel for interpolation when rotating.
  const margin = radians === 0 ? 0 : Math.min(1, width / 4, height / 4);
  const projectedWidth = ratio * cos + span;
  const projectedHeight = ratio * span + cos;
  const maxHeight = Math.min((width - 2 * margin) / projectedWidth, (height - 2 * margin) / projectedHeight);
  const cropHeight = maxHeight * 100 / settings.zoom;
  const cropWidth = cropHeight * ratio;
  const insetX = (cropHeight * projectedWidth / 2 + margin) / width;
  const insetY = (cropHeight * projectedHeight / 2 + margin) / height;
  const x = clamp(settings.x, insetX, 1 - insetX);
  const y = clamp(settings.y, insetY, 1 - insetY);
  return {
    x, y, radians, cos, sin, cropWidth, cropHeight,
    centerX: x * width, centerY: y * height,
    boxWidth: width * cos + height * span,
    boxHeight: width * span + height * cos
  };
}

export function drawCrop(canvas, image, settings, size = dimensions(settings.orientation)) {
  const [width, height] = size;
  const crop = cropGeometry(image.width, image.height, settings);
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, width, height);
  ctx.translate(width / 2, height / 2);
  ctx.scale(width / crop.cropWidth, height / crop.cropHeight);
  ctx.rotate(crop.radians);
  ctx.drawImage(image, -crop.centerX, -crop.centerY);
  ctx.resetTransform();
  return ctx;
}

export function luminance(rgba, gains = [1, 1, 1]) {
  const gray = new Uint8Array(rgba.length / 4);
  const [red, green, blue] = gains;
  for (let i = 0, p = 0; p < gray.length; i += 4, p++) {
    gray[p] = Math.round(.299 * Math.min(255, rgba[i] * red) +
      .587 * Math.min(255, rgba[i + 1] * green) + .114 * Math.min(255, rgba[i + 2] * blue));
  }
  return gray;
}

export function colorBalance(rgba) {
  const sums = [0, 0, 0];
  let samples = 0;
  for (let i = 0; i < rgba.length; i += 4) {
    const r = rgba[i], g = rgba[i + 1], b = rgba[i + 2];
    const low = Math.min(r, g, b), high = Math.max(r, g, b);
    // Sample likely neutrals in the middle tones. Saturated subjects and clipped pixels are excluded.
    if (low < 30 || high > 225 || high - low > 45) continue;
    sums[0] += r;
    sums[1] += g;
    sums[2] += b;
    samples++;
  }
  if (!samples || samples < rgba.length / 20) return null;
  const means = sums.map(sum => sum / samples);
  if (Math.max(...means) - Math.min(...means) < 14) return null;
  const middle = (means[0] + means[1] + means[2]) / 3;
  return means.map(channel => clamp(1 + .7 * (middle / channel - 1), .85, 1.15));
}

function histogram(gray) {
  const bins = new Uint32Array(256);
  for (const value of gray) bins[value]++;
  return bins;
}

function percentile(bins, count, fraction) {
  const rank = Math.round((count - 1) * fraction);
  let total = 0;
  for (let value = 0; value < bins.length; value++) {
    total += bins[value];
    if (total > rank) return value;
  }
  return 255;
}

export function suggestTone(gray, balance = null) {
  const bins = histogram(gray);
  const low = percentile(bins, gray.length, .1);
  const middle = percentile(bins, gray.length, .5);
  const high = percentile(bins, gray.length, .9);
  if (high > low && high - low < 115) return 'contrast';
  if (low < 43 && middle < 135) return 'shadows';
  if (high > 234 && middle > 138) return 'lights';
  return balance ? 'balance' : 'neutral';
}

function stretchLevels(gray, lowCut, highCut) {
  const bins = histogram(gray);
  const low = percentile(bins, gray.length, lowCut);
  const high = percentile(bins, gray.length, 1 - highCut);
  if (high <= low) return gray;
  return gray.map(value => Math.round(clamp((value - low) * 255 / (high - low), 0, 255)));
}

function liftShadows(value, strength = .5) {
  const limit = .35;
  if (value >= limit) return value;
  const position = value / limit;
  return limit * ((1 - strength) * position + strength * position ** .6);
}

function softenHighlights(value, start, strength) {
  if (value <= start) return value;
  const position = (value - start) / (1 - start);
  return start + (1 - start) * ((1 - strength) * position + strength * position ** 2.2);
}

function blurAxis(input, output, width, height, radius, vertical) {
  const length = vertical ? height : width;
  const lines = vertical ? width : height;
  const stride = vertical ? width : 1;
  const lineStride = vertical ? 1 : width;
  const diameter = 2 * radius + 1;
  for (let column = 0; column < lines; column++) {
    const start = column * lineStride;
    let total = input[start] * (radius + 1);
    for (let n = 1; n <= radius; n++) total += input[start + Math.min(n, length - 1) * stride];
    for (let n = 0; n < length; n++) {
      output[start + n * stride] = total / diameter;
      total += input[start + Math.min(n + radius + 1, length - 1) * stride];
      total -= input[start + Math.max(n - radius, 0) * stride];
    }
  }
}

function prepareKrinik(gray, width, height) {
  const bins = histogram(gray);
  const toneAt = fraction => percentile(bins, gray.length, fraction) / 255;
  const low = toneAt(.1);
  const mid = toneAt(.5);
  const high = toneAt(.9);

  // Keep the original recipe's stages. Derive their strengths from the retained crop.
  const shadows = clamp((.34 - low) / .30, 0, 1);
  const highlights = clamp((high - .68) / .29, 0, 1);
  const haze = clamp((.66 - (high - low)) / .50, 0, 1);
  const gamma = clamp(1.05 + (mid - .42) * .74 + highlights * .18 - shadows * .19, .82, 1.4);
  const lift = .08 + shadows * .66;
  const highlightStart = clamp(high - .12, .62, .82);
  const rolloff = .10 + highlights * .82;
  const clarity = .12 + haze * .52;
  const black = Math.min(toneAt(.01), .07);
  const white = Math.max(toneAt(.995), .92);
  const levels = gray.map(value => Math.round(255 * clamp((value / 255 - black) / (white - black), 0, 1)));
  const blurred = Float32Array.from(levels);
  const buffer = new Float32Array(blurred.length);
  // Approximate the KCCP dehaze radius with three separable box passes.
  for (const radius of [39, 39, 40]) {
    blurAxis(blurred, buffer, width, height, radius, false);
    blurAxis(buffer, blurred, width, height, radius, true);
  }
  return levels.map((value, i) => {
    const clear = clamp(value + clarity * (value - blurred[i]), 0, 255) / 255;
    return Math.round(255 * liftShadows(softenHighlights(clear ** gamma, highlightStart, rolloff), lift));
  });
}

export function prepareTone(gray, width, height, recipe) {
  switch (recipe) {
    case 'neutral': return gray;
    case 'contrast': return stretchLevels(gray, .01, .01);
    case 'shadows': return gray.map(value => Math.round(255 * liftShadows(value / 255)));
    case 'lights': return gray.map(value => Math.round(255 * softenHighlights(value / 255, .68, .7)));
    case 'kccp': return prepareKrinik(gray, width, height);
    default: throw new TypeError('Unknown tone recipe: ' + recipe);
  }
}

// Windows BMP uses bottom-up BGR rows padded to a multiple of four bytes.
export function encodeBmp(gray, width, height) {
  if (!Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0 || gray.length !== width * height) {
    throw new RangeError('BMP dimensions do not match the pixel data');
  }
  const stride = Math.ceil(width * 3 / 4) * 4;
  const imageSize = stride * height;
  const pixelOffset = 54;
  const bytes = new Uint8Array(pixelOffset + imageSize);
  const header = new DataView(bytes.buffer);
  header.setUint16(0, 0x4d42, true);
  header.setUint32(2, bytes.length, true);
  header.setUint32(10, pixelOffset, true);
  header.setUint32(14, 40, true);
  header.setInt32(18, width, true);
  header.setInt32(22, height, true);
  header.setUint16(26, 1, true);
  header.setUint16(28, 24, true);
  header.setUint32(34, imageSize, true);
  header.setInt32(38, 2835, true);
  header.setInt32(42, 2835, true);
  for (let y = height - 1, offset = pixelOffset; y >= 0; y--, offset += stride) {
    for (let x = 0, p = offset; x < width; x++, p += 3) {
      bytes[p] = bytes[p + 1] = bytes[p + 2] = gray[y * width + x];
    }
  }
  return bytes;
}
