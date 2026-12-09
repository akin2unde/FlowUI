export function addChip(
  value: readonly string[],
  draft: string,
): string[] | undefined {
  const chip = draft.trim();
  if (chip && !value.includes(chip)) return [...value, chip];
}
