const MIN_LENGTH = 8;
const MAX_LENGTH = 128;
export const PASSWORD_RANGE = `${MIN_LENGTH}–${MAX_LENGTH}`;

// HTML maxlength and Zod count UTF-16 units. Allow two per Unicode code point.
export const PASSWORD_INPUT_LIMIT = MAX_LENGTH * 2;

function validLength(value: string) {
  if (typeof value !== "string" || value.length > PASSWORD_INPUT_LIMIT) return false;
  const length = [...value].length;
  return length >= MIN_LENGTH && length <= MAX_LENGTH;
}

// Accounts created before composition rules were introduced must still be able to sign in.
export function validLoginPassword(value: string) {
  return validLength(value) && !!value.trim();
}

export function checkNewPassword(value: string) {
  const rules = [
    { key: "length", met: validLength(value) },
    { key: "upper", met: /[A-Z]/.test(value) },
    { key: "lower", met: /[a-z]/.test(value) },
    { key: "digit", met: /[0-9]/.test(value) },
    { key: "symbol", met: /[\p{P}\p{S}]/u.test(value) },
  ] as const;
  return { rules, valid: rules.every(rule => rule.met) };
}
