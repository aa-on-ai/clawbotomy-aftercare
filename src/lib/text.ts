export function publicText(value: string): string {
  return value
    .replace(/\s*—\s*/g, ', ')
    .replace(/\s*–\s*/g, '-');
}
