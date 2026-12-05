export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `spark-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/**
 * Stable identity for an activity. Suggestions are regenerated often, so the
 * title (not the random row id) is what determines whether it has been checked
 * before. Existing takeaways without this id still match through the same key.
 */
export function sparkKey(input: { category: string; title: string }): string {
  const slug = input.title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 64);

  let hash = 0;
  for (let index = 0; index < input.title.length; index += 1) {
    hash = (hash * 31 + input.title.charCodeAt(index)) >>> 0;
  }

  return `${input.category.toLowerCase()}-${slug || 'idea'}-${hash.toString(36)}`;
}

