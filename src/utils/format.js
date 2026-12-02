// JSONPlaceholder titles are all lowercase, so capitalize the first letter.
export function capitalize(text = '') {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

// Post and comment bodies contain "\n" line breaks in the middle of
// sentences. Replace them with spaces so the text reads as one paragraph.
export function cleanText(text = '') {
  return capitalize(text.replace(/\s*\n\s*/g, ' ').trim());
}

// Short preview for the post list: the first `length` characters, cut at a word.
export function preview(text = '', length = 120) {
  const clean = cleanText(text);
  if (clean.length <= length) return clean;
  return `${clean.slice(0, clean.lastIndexOf(' ', length))}…`;
}

export function readingTime(text = '') {
  const words = text.trim().split(/\s+/).length;
  return `${Math.max(1, Math.round(words / 200))} min read`;
}
