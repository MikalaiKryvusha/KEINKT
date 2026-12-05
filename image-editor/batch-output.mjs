export async function folderNames(directory) {
  const taken = new Set();
  for await (const name of directory.keys()) taken.add(name.normalize('NFC').toLowerCase());
  return taken;
}

export function reserveBmpName(original, taken) {
  let base = original.replace(/\.[^.]+$/, '').normalize('NFC');
  base = base.replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').replace(/[. ]+$/g, '').trim();
  if (!base) base = 'sleep-screen';
  if (/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(base)) base = '_' + base;
  base = Array.from(base).slice(0, 100).join('').replace(/[. ]+$/g, '');
  let name = base + '.bmp';
  for (let suffix = 2; taken.has(name.toLowerCase()); suffix++) name = `${base} (${suffix}).bmp`;
  taken.add(name.toLowerCase());
  return name;
}

export async function saveBmp(directory, name, bytes) {
  const handle = await directory.getFileHandle(name, { create: true });
  const writer = await handle.createWritable();
  try {
    await writer.write(bytes);
    await writer.close();
  } catch (error) {
    try { await writer.abort(); } catch { /* The browser may have already closed the stream. */ }
    throw error;
  }
}
