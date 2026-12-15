// Production notes of the copy (lines starting with "> 🛠") never leave career-kb.
export const NOTE = /^\s*> 🛠/;

/** Drops production notes, including every following line of the same blockquote (a note may span lines). */
export function dropNotes(lines) {
  const out = [];
  let inNote = false;
  for (const line of lines) {
    if (NOTE.test(line)) inNote = true;
    else if (inNote && !/^\s*>/.test(line)) inNote = false;
    if (!inNote) out.push(line);
  }
  return out;
}
