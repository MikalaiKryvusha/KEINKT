import { readFileSync, writeFileSync } from 'node:fs';

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const { version } = JSON.parse(read('../package.json'));
const icon = Buffer.from(read('../design/icon/keinkt-icon.svg')).toString('base64');
const html = read('src/editor.html')
  .replace('__KEINKT_VERSION__', version)
  .replace('__KEINKT_ICON__', 'data:image/svg+xml;base64,' + icon)
  .replace('<!-- EDITOR_STYLE -->', () => '<style>\n' + read('src/editor.css') + '</style>')
  .replace('<!-- EDITOR_SCRIPT -->', () => {
    const sources = ['processing.mjs', 'batch-output.mjs', 'src/messages.mjs', 'src/editor.mjs'];
    const script = sources.map(read).join('\n');
    return '<script type="module">\n' + script + '</script>';
  });

const output = new URL('index.html', import.meta.url);
if (process.argv.includes('--check')) {
  if (read('index.html') !== html) throw new Error('Rebuild image-editor/index.html');
} else {
  writeFileSync(output, html, 'utf8');
}
