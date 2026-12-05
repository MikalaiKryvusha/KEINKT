const $ = selector => document.querySelector(selector);
const source = $('#source');
const photo = $('#photo');
const angle = $('#angle');
const zoom = $('#zoom');
const files = $('#files');
const items = [];
const thresholdGrid = [
  0, 8, 2, 10,
  12, 4, 14, 6,
  3, 11, 1, 9,
  15, 7, 13, 5
];

let view = 'gallery';
let current;
let image;
let draft;
let tone;
let cropFrame;
let drag;
let frame;
let routeId = 0;
let directory;
let running = false;
let importing = false;
let errorKey;
let folderError;

function stored(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}

function remember(key, value) {
  try { localStorage.setItem(key, value); } catch { /* The preference remains active in this tab. */ }
}

const initialLanguage = (navigator.language || 'ru').toLowerCase().startsWith('ru') ? 'ru' : 'en';
let language = stored('keinkt-editor-lang') ?? stored('calib-lang') ?? initialLanguage;
if (!['ru', 'en'].includes(language)) language = initialLanguage;
const t = (key, vars = {}) => copy[key][language === 'ru' ? 0 : 1].replace(/\{(\w+)\}/g, (_, name) => vars[name]);
const photoCount = n => t(n === 1 ? 'photo' : 'photos', { n });
const displayName = item => item.file.name.replace(/\.[^.]+$/, '');
const angleFormat = () => new Intl.NumberFormat(language, { maximumFractionDigits: 1, signDisplay: 'exceptZero' });

function applyTheme(value) {
  const theme = value === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  $('#theme-select').value = theme;
}

function applyLanguage() {
  document.documentElement.lang = language;
  document.title = t('title') + ' · KEINKT';
  $('#lang-select').value = language;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = t(el.dataset.i18n); });
  document.querySelectorAll('[data-i18n-label]').forEach(el => el.setAttribute('aria-label', t(el.dataset.i18nLabel)));
  renderError();
  if (view === 'crop' && draft) updateCrop();
  else if (view === 'tone' && frame) renderTone();
  else if (view === 'batch') renderBatch();
  else renderGallery();
}

function renderError() {
  const error = $('#error');
  error.hidden = !errorKey;
  error.textContent = errorKey ? t(errorKey) : '';
}

function control(label, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'button';
  button.textContent = label;
  button.addEventListener('click', onClick);
  return button;
}

function statusOf(item) {
  if (item.state === 'saved') return t('savedInFolder');
  if (item.state === 'failed') return t('failed');
  if (item.state === 'writing') return t('processing');
  if (item.ready) return t('cropped');
  return t('cropPending');
}

function activeRecipe(item, selected = item.recipe) {
  return selected === 'auto' ? item.suggestion : selected;
}

function renderGallery() {
  const grid = $('#gallery-list');
  grid.replaceChildren();
  const add = control('', () => files.click());
  add.className = 'add-card';
  add.disabled = importing || running;
  add.innerHTML = '<span class="plus" aria-hidden="true">+</span><strong></strong><small></small>';
  add.querySelector('strong').textContent = t('add');
  add.querySelector('small').textContent = t('fileFormats');
  grid.append(add);

  for (const item of items) {
    const card = document.createElement('article');
    card.className = 'card';
    const thumbnail = document.createElement('img');
    thumbnail.className = item.settings.orientation === 'tall' ? 'card-photo tall' : 'card-photo';
    thumbnail.src = item.thumbnail;
    thumbnail.alt = '';
    const body = document.createElement('div');
    body.className = 'card-body';
    const title = document.createElement('h3');
    title.textContent = displayName(item);
    const tag = document.createElement('span');
    tag.className = item.ready && item.state !== 'failed' ? 'state' : 'state pending';
    tag.textContent = statusOf(item);
    const description = document.createElement('p');
    description.className = 'meta';
    const size = dimensions(item.settings.orientation).join(' × ');
    description.textContent = item.ready ? size + ' · ' + t(activeRecipe(item)) : t('tonePending');
    const actions = document.createElement('div');
    actions.className = 'actions';
    const edit = control(t(item.ready ? 'editCrop' : 'startCrop'), () => { location.hash = 'crop/' + item.id; });
    edit.disabled = running;
    actions.append(edit);
    if (item.ready) {
      const toneButton = control(t('editTone'), () => { location.hash = 'tone/' + item.id; });
      toneButton.disabled = running;
      actions.append(toneButton);
    }
    const remove = control(t('remove'), () => {
      items.splice(items.indexOf(item), 1);
      renderGallery();
    });
    remove.disabled = running;
    actions.append(remove);
    body.append(tag, title, description, actions);
    card.append(thumbnail, body);
    grid.append(card);
  }

  const ready = items.filter(item => item.ready).length;
  $('#status').textContent = items.length ? t('progress', { ready, total: items.length }) : photoCount(0);
  $('#batch-note').textContent = ready && ready === items.length
    ? t('allReady', { count: photoCount(ready) })
    : items.length ? t('needsCrop', { count: photoCount(items.length - ready) }) : t('empty');
  $('#to-batch').setAttribute('aria-disabled', String(ready === 0 || ready !== items.length));
}

async function loadBitmap(file) {
  const header = new Uint8Array(await file.slice(0, 8).arrayBuffer());
  const png = header.length === 8 && [137, 80, 78, 71, 13, 10, 26, 10].every((n, i) => header[i] === n);
  const jpeg = header[0] === 255 && header[1] === 216 && header[2] === 255;
  if (!png && !jpeg) throw new Error('Unsupported image format');
  return createImageBitmap(file, { imageOrientation: 'from-image' });
}

async function importPhoto(file) {
  const bitmap = await loadBitmap(file);
  try {
    const canvas = document.createElement('canvas');
    const scale = Math.min(1, 300 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return {
      file, id: crypto.randomUUID(), thumbnail: canvas.toDataURL('image/webp', .82),
      settings: { orientation: bitmap.width >= bitmap.height ? 'wide' : 'tall', x: .5, y: .5, zoom: 100, angle: 0 },
      recipe: 'kccp', state: 'pending', ready: false
    };
  } finally {
    bitmap.close();
  }
}

function capture(bitmap, settings) {
  const canvas = document.createElement('canvas');
  const ctx = drawCrop(canvas, bitmap, settings);
  const { width, height } = canvas;
  const rgba = ctx.getImageData(0, 0, width, height).data;
  const gray = luminance(rgba);
  return { canvas, width, height, rgba, gray, balance: colorBalance(rgba) };
}

function adjustedGray(data, recipe) {
  if (recipe === 'balance') return data.balance ? luminance(data.rgba, data.balance) : data.gray;
  const gray = recipe === 'kccp' && data.balance ? luminance(data.rgba, data.balance) : data.gray;
  return prepareTone(gray, data.width, data.height, recipe);
}

function renderEink(canvas, data, recipe) {
  const { width, height } = data;
  const prepared = adjustedGray(data, recipe);
  canvas.width = width;
  canvas.height = height;
  canvas.classList.toggle('tall', width < height);
  const ctx = canvas.getContext('2d');
  const output = ctx.createImageData(width, height);
  // Four tones in an ordered pattern for preview only. The reader dithers the exported BMP.
  for (let y = 0, px = 0; y < height; y++) {
    for (let x = 0; x < width; x++, px++) {
      const tone = prepared[px] / 85;
      const threshold = (thresholdGrid[(y % 4) * 4 + x % 4] + .5) / 16;
      const value = Math.floor(tone + 1 - threshold) * 85;
      const offset = px * 4;
      output.data[offset] = output.data[offset + 1] = output.data[offset + 2] = value;
      output.data[offset + 3] = 255;
    }
  }
  ctx.putImageData(output, 0, 0);
}

function updateThumbnail(item, data) {
  const preview = document.createElement('canvas');
  renderEink(preview, data, activeRecipe(item));
  const canvas = document.createElement('canvas');
  const scale = 300 / Math.max(data.width, data.height);
  canvas.width = Math.round(data.width * scale);
  canvas.height = Math.round(data.height * scale);
  canvas.getContext('2d').drawImage(preview, 0, 0, canvas.width, canvas.height);
  item.thumbnail = canvas.toDataURL('image/webp', .82);
}

function drawSource(crop) {
  const { boxWidth, boxHeight, radians } = crop;
  const scale = Math.min(1, 1200 / Math.max(boxWidth, boxHeight));
  photo.width = Math.max(1, Math.round(boxWidth * scale));
  photo.height = Math.max(1, Math.round(boxHeight * scale));
  photo.classList.toggle('tall', boxWidth < boxHeight);
  source.style.setProperty('--width', Math.round(460 * boxWidth / boxHeight) + 'px');
  const ctx = photo.getContext('2d');
  ctx.translate(photo.width / 2, photo.height / 2);
  ctx.scale(photo.width / boxWidth, photo.height / boxHeight);
  ctx.rotate(radians);
  ctx.drawImage(image, -image.width / 2, -image.height / 2);
}

function updateCrop(redraw = false) {
  cropFrame = cropGeometry(image.width, image.height, draft);
  if (redraw) drawSource(cropFrame);
  const { boxWidth, boxHeight, cos, sin, cropWidth, cropHeight, centerX, centerY, x, y } = cropFrame;
  draft.x = x;
  draft.y = y;
  const dx = centerX - image.width / 2;
  const dy = centerY - image.height / 2;
  const left = boxWidth / 2 + cos * dx - sin * dy - cropWidth / 2;
  const top = boxHeight / 2 + sin * dx + cos * dy - cropHeight / 2;
  Object.assign($('.outline').style, {
    left: `${left / boxWidth * 100}%`, top: `${top / boxHeight * 100}%`,
    width: `${cropWidth / boxWidth * 100}%`, height: `${cropHeight / boxHeight * 100}%`
  });
  document.querySelectorAll('[data-orientation]').forEach(el => el.setAttribute('aria-pressed', el.dataset.orientation === draft.orientation));
  $('#zoom-value').value = draft.zoom + '%';
  angle.value = draft.angle;
  const degrees = angleFormat().format(draft.angle) + '°';
  angle.setAttribute('aria-valuetext', degrees);
  $('#angle-value').value = degrees;
}

function renderTone() {
  $('#recipe-title').textContent = t('recommended', { name: t(current.suggestion) });
  $('#recipe-note').textContent = t(current.suggestion + 'Detail');
  document.querySelectorAll('[data-recipe]').forEach(el => el.setAttribute('aria-pressed', el.dataset.recipe === tone));
  const original = $('#original');
  original.width = frame.width;
  original.height = frame.height;
  original.classList.toggle('tall', frame.width < frame.height);
  original.getContext('2d').drawImage(frame.canvas, 0, 0);
  renderEink($('#preview'), frame, activeRecipe(current, tone));
}

function renderBatch() {
  const list = $('#queue');
  list.replaceChildren();
  for (const item of items) {
    const row = document.createElement('li');
    const label = document.createElement('strong');
    const meta = document.createElement('span');
    label.textContent = item.outputName ?? displayName(item) + '.bmp';
    meta.className = 'meta';
    meta.textContent = item.state === 'pending' ? dimensions(item.settings.orientation).join(' × ') : statusOf(item);
    row.append(label, meta);
    list.append(row);
  }

  const canPick = typeof window.showDirectoryPicker === 'function';
  const saved = items.filter(item => item.state === 'saved').length;
  const failed = items.filter(item => item.state === 'failed').length;
  $('#folder-name').textContent = directory?.name ?? t(canPick ? 'folderRequired' : 'folderUnsupported');
  $('#pick-folder').disabled = running || !canPick;
  $('#run').disabled = running || !directory || saved === items.length;
  $('#run').textContent = failed ? t('retry') : t('run');
  $('#result').textContent = folderError ? t(folderError)
    : running ? t('batchRunning')
    : failed ? t('batchPartial', { count: photoCount(saved), failed })
    : saved ? t('batchDone', { count: photoCount(saved), folder: directory.name }) : '';
}

function show(next) {
  view = next;
  document.querySelectorAll('.view').forEach(el => { el.hidden = el.id !== 'view-' + view; });
  window.scrollTo(0, 0);
}

async function route() {
  const request = ++routeId;
  const [next, id] = location.hash.slice(1).split('/');
  current = items.find(item => item.id === id);
  image?.close();
  image = undefined;
  draft = undefined;
  frame = undefined;
  drag = undefined;

  if (next === 'batch' && items.length && items.every(item => item.ready)) {
    show('batch');
    renderBatch();
    return;
  }
  if (!running && current && (next === 'crop' || (next === 'tone' && current.ready))) {
    show('gallery');
    renderGallery();
    let loaded;
    try { loaded = await loadBitmap(current.file); }
    catch {
      if (request !== routeId) return;
      errorKey = 'openError';
      renderError();
      location.hash = 'gallery';
      return;
    }
    if (request !== routeId) {
      loaded.close();
      return;
    }
    document.querySelectorAll('[data-name]').forEach(el => { el.textContent = current.file.name; });
    if (next === 'crop') {
      image = loaded;
      draft = { ...current.settings };
      zoom.value = draft.zoom;
      show('crop');
      updateCrop(true);
    } else {
      frame = capture(loaded, current.settings);
      loaded.close();
      tone = current.recipe;
      show('tone');
      renderTone();
    }
    return;
  }
  show('gallery');
  renderGallery();
}

function moveCrop(dx, dy) {
  if (!cropFrame || !draft) return;
  const { cos, sin, boxWidth, boxHeight } = cropFrame;
  const visualX = dx * boxWidth;
  const visualY = dy * boxHeight;
  draft.x += (cos * visualX + sin * visualY) / image.width;
  draft.y += (cos * visualY - sin * visualX) / image.height;
  updateCrop();
}

source.addEventListener('pointerdown', event => {
  if (!image) return;
  source.setPointerCapture(event.pointerId);
  drag = { x: event.clientX, y: event.clientY };
});
source.addEventListener('pointermove', event => {
  if (!drag) return;
  moveCrop((event.clientX - drag.x) / source.clientWidth, (event.clientY - drag.y) / source.clientHeight);
  drag = { x: event.clientX, y: event.clientY };
});
source.addEventListener('lostpointercapture', () => { drag = undefined; });
source.addEventListener('keydown', event => {
  const directions = { ArrowLeft: [-.015, 0], ArrowRight: [.015, 0], ArrowUp: [0, -.015], ArrowDown: [0, .015] };
  if (!directions[event.key]) return;
  event.preventDefault();
  moveCrop(...directions[event.key]);
});
document.querySelectorAll('[data-orientation]').forEach(el => el.addEventListener('click', () => {
  draft.orientation = el.dataset.orientation;
  updateCrop();
}));
document.querySelectorAll('[data-recipe]').forEach(el => el.addEventListener('click', () => {
  tone = el.dataset.recipe;
  renderTone();
}));
zoom.addEventListener('input', () => { draft.zoom = Number(zoom.value); updateCrop(); });
angle.addEventListener('input', () => { draft.angle = Number(angle.value); updateCrop(true); });
$('#center').addEventListener('click', () => { draft.x = draft.y = .5; updateCrop(); });

function resetOutput(item) {
  item.state = 'pending';
  item.outputName = undefined;
}

$('#apply-crop').addEventListener('click', () => {
  const prepared = capture(image, draft);
  current.settings = draft;
  current.ready = true;
  current.recipe = 'kccp';
  current.suggestion = suggestTone(prepared.gray, prepared.balance);
  resetOutput(current);
  updateThumbnail(current, prepared);
  location.hash = 'tone/' + current.id;
});
$('#apply-tone').addEventListener('click', () => {
  if (current.recipe !== tone) resetOutput(current);
  current.recipe = tone;
  updateThumbnail(current, frame);
  location.hash = 'gallery';
});

$('#lang-select').addEventListener('change', event => {
  language = event.target.value;
  remember('keinkt-editor-lang', language);
  applyLanguage();
});
$('#theme-select').addEventListener('change', event => {
  applyTheme(event.target.value);
  remember('keinkt-editor-theme', event.target.value);
});

files.addEventListener('change', async () => {
  const selected = [...files.files];
  files.value = '';
  if (!selected.length || importing || running) return;
  importing = true;
  renderGallery();
  const added = [];
  for (const file of selected) {
    try { added.push(await importPhoto(file)); }
    catch { /* Report rejected files without discarding the other imports. */ }
  }
  items.push(...added);
  errorKey = added.length === selected.length ? undefined : 'inputError';
  renderError();
  importing = false;
  if (added.length === 1) location.hash = 'crop/' + added[0].id;
  else renderGallery();
});
$('#to-batch').addEventListener('click', event => {
  if (event.currentTarget.getAttribute('aria-disabled') === 'true') event.preventDefault();
});

$('#pick-folder').addEventListener('click', async () => {
  folderError = undefined;
  try {
    const picked = await window.showDirectoryPicker({ mode: 'readwrite' });
    if (!directory || !await directory.isSameEntry(picked)) items.forEach(resetOutput);
    directory = picked;
  } catch (error) {
    if (error.name !== 'AbortError') folderError = 'folderError';
  }
  renderBatch();
});

async function encodeItem(item) {
  const bitmap = await loadBitmap(item.file);
  try {
    const data = capture(bitmap, item.settings);
    return encodeBmp(adjustedGray(data, activeRecipe(item)), data.width, data.height);
  } finally {
    bitmap.close();
  }
}

$('#run').addEventListener('click', async () => {
  if (running || !directory) return;
  running = true;
  folderError = undefined;
  renderBatch();
  try {
    const taken = await folderNames(directory);
    for (const item of items.filter(item => item.state !== 'saved')) {
      item.state = 'writing';
      item.outputName = reserveBmpName(item.file.name, taken);
      if (view === 'batch') renderBatch();
      try {
        await saveBmp(directory, item.outputName, await encodeItem(item));
        item.state = 'saved';
      } catch {
        item.state = 'failed';
      }
    }
  } catch {
    folderError = 'folderError';
  } finally {
    running = false;
    if (view === 'batch') renderBatch();
    else if (view === 'gallery') renderGallery();
  }
});

applyTheme(stored('keinkt-editor-theme'));
applyLanguage();
window.addEventListener('hashchange', route);
route();
