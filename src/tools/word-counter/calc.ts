export function count(text: string) {
  const words = (text.match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}'’-]*/gu) || []).length;
  return {
    words, characters: [...text].length, noSpaces: [...text.replace(/\s/g, '')].length,
    sentences: (text.match(/[^.!?।\n]+[.!?।]*/g) || []).filter((s) => /[\p{L}\p{N}]/u.test(s)).length,
    minutes: words ? Math.max(1, Math.ceil(words / 200)) : 0,
  };
}
