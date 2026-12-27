function headingParts(value) {
  const text = value.trim();
  const lines = text.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
  if (lines.length > 1) return { before: lines.slice(0, -1).join('\n'), accent: lines[lines.length - 1], breakBeforeAccent: true };
  const sentences = text.split(/(?<=[.!?])\s+(?=\S)/u);
  if (sentences.length > 1) return { before: sentences.slice(0, -1).join('\n'), accent: sentences[sentences.length - 1], breakBeforeAccent: true };
  const words = text.split(/\s+/);
  if (words.length > 2) return { before: words.slice(0, -2).join(' '), accent: words.slice(-2).join(' '), breakBeforeAccent: false };
  return { before: '', accent: text, breakBeforeAccent: false };
}
module.exports = { headingParts };
