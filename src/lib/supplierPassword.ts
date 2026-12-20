const MIN_LENGTH = 8;
const MAX_LENGTH = 128;
export const PASSWORD_RANGE = `${MIN_LENGTH}–${MAX_LENGTH}`;

// HTML maxlength and Zod count UTF-16 units. Allow two per Unicode code point.
export const PASSWORD_INPUT_LIMIT = MAX_LENGTH * 2;

export function validPassword(value: string) {
  if (typeof value !== "string" || value.length > PASSWORD_INPUT_LIMIT || !value.trim()) return false;
  const length = [...value].length;
  return length >= MIN_LENGTH && length <= MAX_LENGTH;
}
