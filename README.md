<a name="english"></a>

<p align="center"><img src="design/icon/keinkt-icon.svg" width="128" alt="KEINKT icon: an e-reader screen showing the panel's four gray tones"></p>

<h2 align="center">KEINKT</h2>

<p align="center">
  <a href="#english"><img src="https://img.shields.io/badge/English-2C7BE5?style=for-the-badge" alt="English"></a>
  &nbsp;
  <a href="#russian"><img src="https://img.shields.io/badge/Русский-C0392B?style=for-the-badge" alt="Русский"></a>
</p>

<p align="center"><b>Krinik E-Ink Tools</b><br>
Browser tools for e-ink readers: calibrate the screen's gray tones from a photo, prepare pictures for the panel</p>

<p align="center"><i>❤️ Dedicated to my mother, Sofia Fadeevna Kryvusha — a great reader and lover of books, who gave me my love of reading.</i></p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-yellow.svg" alt="License: MIT"></a>
  <img src="https://img.shields.io/badge/single_HTML_file-no_install-0E6B66.svg" alt="A single HTML file, no install">
  <img src="https://img.shields.io/badge/dependencies-0-3DDC84.svg" alt="Zero dependencies">
  <img src="https://img.shields.io/badge/offline-your_photo_stays_local-555D60.svg" alt="Works offline, your photo stays on your computer">
  <a href="https://github.com/MikalaiKryvusha/Krinik-Custom-CrossPoint"><img src="https://img.shields.io/badge/firmware-KCCP-1E1E1E.svg" alt="Firmware: KCCP"></a>
</p>

[Читать по-русски →](#russian)

> [!TIP]
> **Sister project — [KCCP · Krinik Custom CrossPoint](https://github.com/MikalaiKryvusha/Krinik-Custom-CrossPoint)**, the
> custom CrossPoint Reader firmware for the Xteink X4 Pro (formerly *krinik*). The two projects work as one: KCCP draws the
> calibration cards, reads the curves KEINKT makes and shows pictures and sleep screens through them.
> **[KCCP firmware releases →](https://github.com/MikalaiKryvusha/Krinik-Custom-CrossPoint/releases)**


**KEINKT** is a set of small tools for people who read on e-ink. Each tool is one HTML file: download it from
[Releases](../../releases), open it with a double click, and it works in the browser — no install, no account, no
server. The code is plain JavaScript modules built into the page (`<script type="module">`); a library a tool may need
is baked into the file too — no npm, nothing fetched at run time. Nothing you load into a tool leaves your computer.

> **Built for the Xteink X4 Pro and CrossPoint.** The tools are developed and tested on the **Xteink X4 Pro** and are
> closely tied to the [CrossPoint Reader](https://github.com/crosspoint-reader/crosspoint-reader) firmware — in
> particular to its much-improved fork [**KCCP**](https://github.com/MikalaiKryvusha/Krinik-Custom-CrossPoint), which draws
> the calibration screens, reads the curves and shows pictures in gray through them. Other readers and firmwares may
> work; they are not tested.

| Tool | What it does | State |
|---|---|---|
| **KEINKT Calibrator** | Measures how your e-ink screen really shows grays, from phone photos, and gives the reader a correction curve | **1.0.0** — [open](https://mikalaikryvusha.github.io/KEINKT/calibrator/) |
| **KEINKT Image Editor** | Crops, straightens and prepares a collection of sleep screens | **2.0.0** — [open](https://mikalaikryvusha.github.io/KEINKT/image-editor/) |

### KEINKT Calibrator

**Open it in the browser: [https://mikalaikryvusha.github.io/KEINKT/calibrator/](https://mikalaikryvusha.github.io/KEINKT/calibrator/)** — or download `KEINKT-Calibrator-1.0.0.html` from [release 1.0.0](../../releases/tag/v1.0.0) and
open it offline.

<p align="center">
  <img src="design/calibrator-res-en.webp" width="100%" alt="KEINKT Calibrator: the card found in the photo and straightened, the measured screen response with the correction curve, before and after ramps and the Download panel_curve.txt button">
</p>
<p align="center">
  <img src="design/calibrator-cond-en.webp" width="100%" alt="How to photograph the screen: frontlight off, light theme, daylight, no glare or shadows, no tilt — each as a do / don't drawing">
</p>

Every e-ink panel shows grays its own way: one crushes the shadows, another washes out the light tones. A photo
prepared on a computer looks different on the reader. The calibrator measures your panel and gives the reader a
correction, so pictures and sleep images look the way they do on a computer.

1. On the reader: **Settings → Display → Screen calibration** → the pictures (or books) calibration screen. The reader
   draws a card of 33 gray steps and four corner marks.
2. Photograph the screen: frontlight off, light theme, daylight, no glare or shadows, camera level and the reader
   parallel to it. The page shows each condition as a do / don't drawing.
3. Drop the photo into the page — or several photos of the same screen: they are measured together, which averages
   out the shot-to-shot spread. The page finds the marks, straightens the perspective, works out the rotation, evens
   out the light against the paper and the black marks, measures the 33 steps and computes the curve.
4. Download `panel_curve.txt` (or `panel_curve_book.txt` for images in books), put it into the hidden `/.crosspoint/`
   folder on the memory card (on a Mac, `⌘⇧.` shows hidden files; for Wi-Fi transfer, enable **Show Hidden Files** in
   the firmware settings),
   and tick the checkbox in **Screen calibration**: the curve is read from the card that moment (if it was ticked,
   untick and tick it again).
5. Optional, the second iteration: open the same calibration screen again — now with the correction — photograph it,
   and the page shows how evenly the tones fall and refines the curve from this photo. On a fresh page drop the curve
   file from the card together with the photo.

On a real X4 Pro (05.11.2026) the screen went from 17.6 to 2.2–2.5 gray points off the straight line on average for
pictures and from 9.1 to 1.1–2.7 for books after two iterations — about the spread between two photos of the same screen.

<p align="center">
  <img src="design/accuracy-x4pro-en.png" width="100%" alt="X4 Pro screen response without the curve, with the first curve and with the refined curve under two lights, pictures and books">
</p>

If the marks are not found automatically, you click them by hand; night mode, glare, tilt and overexposure are told
apart and explained. The page speaks English and Russian (more languages are coming).

Requires the **KCCP** firmware (formerly *krinik*) with screen calibration (Xteink X4 / X4 Pro). The curve is a plain text file
of 256 numbers, so other firmwares can adopt it.

### KEINKT Image Editor

Open the [Image Editor](https://mikalaikryvusha.github.io/KEINKT/image-editor/) in desktop Chrome or Edge.
To work offline, download [KEINKT-Image-Editor-2.0.0.html](../../releases/download/v2.0.0/KEINKT-Image-Editor-2.0.0.html)
and open the downloaded file.

1. Add PNG and JPEG files to the gallery with **+**. Frame each photo and straighten it with the rotation slider.
2. Select **Apply crop** to open tone adjustments. In the working build, **KCCP Krinik** uses the original Oblivion recipe by default. **KCCP Krinik Auto** also adjusts midtones for the crop.
3. Choose an output folder and select **Process**. The editor writes one BMP per photo for Xteink X4 Pro with KCCP-mama.

For sequential or random sleep screens, copy the BMPs into the `sleep` folder on the reader's memory card.

### Development

- `calibrator/index.html` — the tool itself; the analysis core sits between `CORE-BEGIN` and `CORE-END`.
- `node calibrator/test.mjs` — the core on synthetic photos with a known panel response: straight, rotated, upside down
  with perspective, tilted with uneven light, small in the frame, night mode, manual marks, both card kinds, several
  photos with shot-to-shot spread, the second iteration from a check photo, the check deviation.
- `node image-editor/build.mjs` — build the standalone editor. Run `node --test image-editor/tests/processing.test.mjs`
  for processing and `node image-editor/tests/editor-smoke.mjs` for the offline browser flow.
- Calibrator screens and flows captured from the page with [KUIPS](https://github.com/MikalaiKryvusha/KUIPS).
  [Desktop](calibrator/design/flow-map.html) · [Tablet](calibrator/design/flow-map-tablet.html) · [Phone](calibrator/design/flow-map-phone.html)
- With Node.js 20 or later, run `npm ci` to install KUIPS 1.3.1, then `npx playwright install chromium` to capture screens.
  From the project root, run `npx kuips check --root calibrator` for the desktop sheet. For a phone
  or tablet sheet, pass its manifest via `--manifest` and its HTML via `--out`, both relative to `calibrator/`.
  Use the same options with `npx kuips shoot` to capture new frames and with `npx kuips build` to generate the sheet.

### Licence

MIT — see [LICENSE](LICENSE).

---

<a name="russian"></a>

<p align="center"><img src="design/icon/keinkt-icon.svg" width="128" alt="Иконка KEINKT: экран читалки с четырьмя серыми тонами панели"></p>

<h2 align="center">KEINKT</h2>

<p align="center">
  <a href="#english"><img src="https://img.shields.io/badge/English-2C7BE5?style=for-the-badge" alt="English"></a>
  &nbsp;
  <a href="#russian"><img src="https://img.shields.io/badge/Русский-C0392B?style=for-the-badge" alt="Русский"></a>
</p>

<p align="center"><b>Krinik E-Ink Tools</b><br>
Браузерные инструменты для e-ink читалок: калибровка серых тонов экрана по фото и подготовка картинок под экран</p>

<p align="center"><i>❤️ Проект посвящён моей маме — Кривуше Софии Фадеевне, очень большому читателю-книголюбу, которая привила мне любовь к чтению книг.</i></p>

[Read in English →](#english)

> [!TIP]
> **Проект-побратим — [KCCP · Krinik Custom CrossPoint](https://github.com/MikalaiKryvusha/Krinik-Custom-CrossPoint)**,
> своя прошивка CrossPoint Reader для Xteink X4 Pro (прежнее имя — *krinik*). Два проекта работают как одно целое: KCCP
> рисует калибровочные карточки, читает кривые, которые делает KEINKT, и показывает через них картинки и заставки сна.
> **[Релизы прошивки KCCP →](https://github.com/MikalaiKryvusha/Krinik-Custom-CrossPoint/releases)**


**KEINKT** — набор небольших инструментов для тех, кто читает с e-ink. Каждый инструмент — один HTML-файл: скачайте его
из [релизов](../../releases), откройте двойным щелчком, и он работает в браузере — без установки, учётной записи и
сервера. Код — обычные JavaScript-модули, встроенные в страницу (`<script type="module">`); библиотека, если инструменту
она понадобится, тоже вшивается в файл — без npm и без загрузок во время работы. Всё, что вы в него загружаете,
остаётся на вашем компьютере.

> **Сделано под Xteink X4 Pro и CrossPoint.** Инструменты разрабатываются и тестируются на **Xteink X4 Pro** и тесно
> завязаны на прошивку [CrossPoint Reader](https://github.com/crosspoint-reader/crosspoint-reader) — в частности на её
> сильно улучшенный форк [**KCCP**](https://github.com/MikalaiKryvusha/Krinik-Custom-CrossPoint): он рисует калибровочные
> экраны, читает кривые и показывает картинки в сером через них. Другие читалки и прошивки могут работать, но не
> тестируются.

| Инструмент | Что делает | Состояние |
|---|---|---|
| **KEINKT Calibrator** | Измеряет по фото, как ваш e-ink экран показывает серые тона, и даёт читалке кривую поправки | **1.0.0** — [открыть](https://mikalaikryvusha.github.io/KEINKT/calibrator/) |
| **KEINKT Image Editor** | Кадрирует, поворачивает и готовит подборку заставок | **2.0.0** — [открыть](https://mikalaikryvusha.github.io/KEINKT/image-editor/) |

### KEINKT Calibrator

**Открыть в браузере: [https://mikalaikryvusha.github.io/KEINKT/calibrator/](https://mikalaikryvusha.github.io/KEINKT/calibrator/)** — или скачайте `KEINKT-Calibrator-1.0.0.html` из [выпуска 1.0.0](../../releases/tag/v1.0.0) и
открывайте без интернета.

<p align="center">
  <img src="design/calibrator-res-ru.webp" width="100%" alt="KEINKT Calibrator: карточка найдена на фото и выпрямлена, измеренный отклик экрана с кривой поправки, полосы без и с поправкой, кнопка «Скачать panel_curve.txt»">
</p>
<p align="center">
  <img src="design/calibrator-cond-ru.webp" width="100%" alt="Как фотографировать экран: подсветка выключена, светлая тема, дневной свет, без бликов и теней, без наклона — каждое условие рисунком «так / не так»">
</p>

Каждая e-ink панель показывает серое по-своему: одна темнит тени, другая сливает светлые тона. Фото, подготовленное на
компьютере, на читалке выглядит иначе. Калибратор измеряет вашу панель и даёт читалке поправку, чтобы картинки и
заставки выглядели так же, как на компьютере.

1. На читалке: **Настройки → Экран → Калибровка экрана** → калибровочный экран картинок (или книг). Читалка рисует
   карточку из 33 серых ступеней и четырёх угловых меток.
2. Сфотографируйте экран: подсветка выключена, светлая тема, дневной свет, без бликов и теней, камера ровно, читалка
   параллельно ей. Каждое условие страница показывает рисунком «так / не так».
3. Перетащите фото на страницу — или несколько фото одного экрана: они считаются вместе, и разброс между снимками
   усредняется. Страница найдёт метки, выпрямит перспективу, определит поворот, выровняет свет по бумаге и чёрным
   меткам, измерит 33 ступени и рассчитает кривую.
4. Скачайте `panel_curve.txt` (или `panel_curve_book.txt` для картинок в книгах), положите в скрытую папку `/.crosspoint/`
   на карте памяти (на Mac скрытые файлы показывает `⌘⇧.`; для передачи по Wi-Fi включите **Показать скрытые файлы**
   в настройках прошивки),
   и поставьте галочку в **Калибровке экрана**: кривая читается с карты в этот момент (если галочка стояла — снимите
   и поставьте её вновь).
5. Для второй итерации откройте калибровочный экран с поправкой и сфотографируйте его. Страница
   покажет, насколько ровно легли тона, и уточнит кривую по этому фото. На заново открытой странице перетащите вместе
   с фото файл кривой с карты.

На настоящей X4 Pro (05.11.2026) после двух итераций экран отходит от прямой в среднем на 2,2–2,5 пункта серого вместо
17,6 на картинках и на 1,1–2,7 вместо 9,1 на книгах — это и есть разброс между двумя фото одного экрана.

<p align="center">
  <img src="design/accuracy-x4pro-ru.png" width="100%" alt="Отклик экрана X4 Pro без кривой, с первой и с уточнённой кривой при двух освещениях, картинки и книги">
</p>

Если метки не нашлись сами, их можно указать вручную; ночной режим, блик, наклон и пересвет распознаются и объясняются.
Страница говорит по-английски и по-русски (другие языки — следом).

Нужна прошивка **KCCP** (прежде *krinik*) с калибровкой экрана (Xteink X4 / X4 Pro). Кривая — обычный текстовый файл из 256
чисел, другие прошивки могут её подхватить.

### KEINKT Image Editor

Откройте [редактор](https://mikalaikryvusha.github.io/KEINKT/image-editor/) в настольном Chrome или Edge.
Для работы без интернета скачайте [KEINKT-Image-Editor-2.0.0.html](../../releases/download/v2.0.0/KEINKT-Image-Editor-2.0.0.html)
и откройте скачанный файл.

1. Добавьте PNG и JPEG в галерею через **+**. Выставьте кадр каждого фото и поправьте поворот ползунком.
2. Нажмите **Применить кадр**, чтобы перейти к тонокоррекции. В рабочей сборке по умолчанию выбран **KCCP Krinik** с исходным рецептом заставок Oblivion. **KCCP Krinik Авто** дополнительно подстраивает полутона под кадр.
3. Выберите выходную папку и нажмите **Выполнить**. Редактор запишет по одному BMP для каждого фото под Xteink X4 Pro с KCCP-mama.

Для показа заставок по очереди или в случайном порядке скопируйте BMP в папку `sleep` на карте памяти читалки.

### Разработка

- `calibrator/index.html` — сам инструмент; ядро анализа — между `CORE-BEGIN` и `CORE-END`.
- `node calibrator/test.mjs` — ядро на синтетических фото с известной кривой панели: прямо, боком, вверх ногами с
  перспективой, под наклоном с неровным светом, мелко в кадре, ночной режим, ручные метки, оба вида карточки, несколько
  фото с разбросом между снимками, вторая итерация по проверочному фото, отклонение проверки.
- `node image-editor/build.mjs` — собрать автономный редактор. Команда `node --test image-editor/tests/processing.test.mjs`
  проверяет обработку, а `node image-editor/tests/editor-smoke.mjs` — работу в браузере без интернета.
- Экраны и переходы калибратора, снятые с рабочей страницы с помощью [KUIPS](https://github.com/MikalaiKryvusha/KUIPS).
  [Компьютер](calibrator/design/flow-map.html) · [Планшет](calibrator/design/flow-map-tablet.html) · [Телефон](calibrator/design/flow-map-phone.html)
- С Node.js 20 или новее установите KUIPS 1.3.1 командой `npm ci`, затем Chromium командой `npx playwright install chromium`.
  Из корня проекта запустите `npx kuips check --root calibrator`, чтобы проверить лист для компьютера. Для листа
  телефона или планшета укажите путь к манифесту в `--manifest` и путь к HTML в `--out` относительно `calibrator/`.
  С теми же параметрами `npx kuips shoot` снимет кадры, а `npx kuips build` соберёт лист.

### Лицензия

MIT — см. [LICENSE](LICENSE).
