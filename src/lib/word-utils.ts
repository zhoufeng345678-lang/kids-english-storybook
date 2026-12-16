export interface WordCardLike {
  word: string;
  translation?: string | null;
  phonetic?: string | null;
  group?: string | null;
}

export function collectGroups(cards: readonly WordCardLike[]): string[] {
  const groups = cards
    .map((card) => card.group?.trim())
    .filter((group): group is string => Boolean(group));
  return [...new Set(groups)].sort((a, b) => a.localeCompare(b, 'zh-CN'));
}

export function filterWordCards<T extends WordCardLike>(
  cards: readonly T[],
  query: string,
  group: string | null,
): T[] {
  const keyword = query.trim().toLowerCase();

  return cards.filter((card) => {
    if (group && card.group !== group) return false;
    if (!keyword) return true;

    const haystack = [card.word, card.translation, card.phonetic]
      .filter((value): value is string => Boolean(value))
      .map((value) => value.toLowerCase());

    return haystack.some((value) => value.includes(keyword));
  });
}
