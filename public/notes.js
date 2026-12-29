// Lit CHANGELOG.md, servi sous notes.md : une entrée par titre « ## x.y.z », en français puis en anglais.
export function analyser(md) {
  const versions = []; let v = null, partie;
  for (const brut of md.split('\n')) {
    const l = brut.trim(); if (!l) continue;
    if (/^##\s/.test(l)) {
      const m = /^##\s+(\d+\.\d+\.\d+)$/.exec(l); v = m && { version: m[1], fr: [], en: [] };
      if (v) { versions.push(v); partie = v.fr; } continue;
    }
    if (!v) continue;
    if (l === '### English') { partie = v.en; continue; }
    const b = /^(###|-)\s+(.*)$/.exec(l);
    partie.push(b ? { type: b[1] === '-' ? 'point' : 'titre', texte: b[2] } : { type: 'texte', texte: l });
  }
  return versions.map(x => x.en.length ? x : { ...x, en: x.fr });
}
