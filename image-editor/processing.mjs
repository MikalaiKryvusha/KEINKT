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

// sleep_image.py --recipe5 uses Pillow's grayscale, Lanczos-3, autocontrast
// and radius-40 unsharp mask. Round each intermediate image to eight bits.
function roundEven(x) {
  const lower = Math.floor(x);
  return x - lower === .5 ? lower + (lower & 1) : Math.round(x);
}

function sinc(x) {
  return x === 0 ? 1 : Math.sin(Math.PI * x) / (Math.PI * x);
}

function resizeAxis(input, width, height, size, vertical) {
  const length = vertical ? height : width;
  if (length === size) return input;
  const lines = vertical ? width : height;
  const stride = vertical ? width : 1;
  const output = new Uint8Array(size * lines);
  const scale = length / size;
  const spread = Math.max(1, scale);
  const unit = 1 << 22;
  for (let i = 0; i < size; i++) {
    const center = (i + .5) * scale;
    const start = Math.max(0, Math.floor(center - 3 * spread + .5));
    const end = Math.min(length, Math.floor(center + 3 * spread + .5));
    const weights = [];
    let sum = 0;
    for (let j = start; j < end; j++) {
      const x = (j - center + .5) / spread;
      const weight = sinc(x) * sinc(x / 3);
      sum += weight;
      weights.push(weight);
    }
    const coeff = weights.map(w => Math.round(w / sum * unit));
    for (let line = 0; line < lines; line++) {
      let p = vertical ? start * width + line : line * width + start;
      let total = unit / 2;
      for (let k = 0; k < coeff.length; k++, p += stride) total += input[p] * coeff[k];
      output[vertical ? i * width + line : line * size + i] = clamp(total >> 22, 0, 255);
    }
  }
  return output;
}

export function krinikCrop(bitmap, settings) {
  const [width, height] = dimensions(settings.orientation);
  const crop = cropGeometry(bitmap.width, bitmap.height, settings);
  const w = Math.max(1, roundEven(crop.cropWidth));
  const h = Math.max(1, roundEven(crop.cropHeight));
  const canvas = document.createElement('canvas');
  // Straightening is an editor extension. Rotate at source resolution.
  if (crop.radians) {
    drawCrop(canvas, bitmap, settings, [w, h]);
  } else {
    const left = clamp(roundEven((bitmap.width - w) / 2 + (settings.x - .5) * bitmap.width), 0, bitmap.width - w);
    const top = clamp(roundEven((bitmap.height - h) / 2 + (settings.y - .5) * bitmap.height), 0, bitmap.height - h);
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, w, h);
    ctx.drawImage(bitmap, -left, -top);
  }
  const pixels = canvas.getContext('2d').getImageData(0, 0, w, h).data;
  const gray = new Uint8Array(w * h);
  for (let p = 0, i = 0; p < gray.length; p++, i += 4) {
    gray[p] = (19595 * pixels[i] + 38470 * pixels[i + 1] + 7471 * pixels[i + 2] + 32768) >> 16;
  }
  const rows = resizeAxis(gray, w, h, width, false);
  return resizeAxis(rows, width, h, height, true);
}

function blurAxis(input, output, width, height, vertical) {
  // Pillow GaussianBlur(40): three fractional box passes per axis.
  // 79 full taps and two fractional end taps, with 24-bit weights.
  const length = vertical ? height : width;
  const lines = vertical ? width : height;
  const stride = vertical ? width : 1;
  for (let line = 0; line < lines; line++) {
    const start = vertical ? line : line * width;
    const at = i => input[start + clamp(i, 0, length - 1) * stride];
    let sum = 0;
    for (let i = -39; i <= 39; i++) sum += at(i);
    for (let i = 0; i < length; i++) {
      const far = at(i + 40);
      const total = sum * 209747 + (at(i - 40) + far) * 103601;
      output[start + i * stride] = (total + (1 << 23)) >>> 24;
      sum += far - at(i - 39);
    }
  }
}

function prepareKrinik(gray, width, height) {
  const bins = histogram(gray);
  let low = 0, high = 255, cut = Math.floor(gray.length * .3 / 100);
  while (low < 255 && bins[low] <= cut) cut -= bins[low++];
  while (high > 0 && !bins[high]) high--;
  const scale = high > low ? 255 / (high - low) : 1;
  const levels = high > low ? gray.map(v => clamp(Math.trunc(v * scale - low * scale), 0, 255)) : gray;
  let blurred = levels.slice(), buffer = new Uint8Array(gray.length);
  for (let pass = 0; pass < 6; pass++) {
    blurAxis(blurred, buffer, width, height, pass >= 3);
    [blurred, buffer] = [buffer, blurred];
  }
  const curve = Uint8Array.from({ length: 256 }, (_, i) =>
    roundEven(255 * liftShadows(softenHighlights((i / 255) ** 1.3, .78, 1), .5)));
  return levels.map((v, i) => curve[clamp(v + Math.trunc((v - blurred[i]) * 64 / 100), 0, 255)]);
}

// A single monotone curve after recipe5. Preserve deep blacks and paper
// whites. Weight the median twice so isolated extremes have little effect.
export function autoMidtones(base) {
  const bins = histogram(base);
  const at = p => percentile(bins, base.length, p);
  const center = (at(.25) + 2 * at(.5) + at(.75)) / 4;
  const shift = clamp((110 - center) * .55, -24, 24);
  const curve = Uint8Array.from({ length: 256 }, (_, value) => {
    const t = clamp((value - 32) / 200, 0, 1);
    const weight = 16 * t ** 2 * (1 - t) ** 2;
    return Math.round(value + shift * weight);
  });
  return base.map(value => curve[value]);
}

export function prepareTone(gray, width, height, recipe) {
  const base = prepareKrinik(gray, width, height);
  if (recipe === 'kccp') return base;
  if (recipe === 'auto') return autoMidtones(base);
  throw new TypeError('Unknown tone recipe: ' + recipe);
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
