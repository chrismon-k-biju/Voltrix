export function checkPasswordStrength(password = '') {
  const value = String(password);
  return {
    minLength: value.length >= 8,
    hasLower: /[a-z]/.test(value),
    hasUpper: /[A-Z]/.test(value),
    hasNumber: /\d/.test(value),
    hasSpecial: /[^A-Za-z0-9]/.test(value)
  };
}

export function validateStrongPassword(password = '') {
  const checks = checkPasswordStrength(password);
  if (
    !checks.minLength ||
    !checks.hasLower ||
    !checks.hasUpper ||
    !checks.hasNumber ||
    !checks.hasSpecial
  ) {
    return 'Password must be at least 8 characters and include uppercase, lowercase, a number, and a special character.';
  }
  return null;
}

export const PASSWORD_RULE_LABELS = [
  { key: 'minLength', label: 'At least 8 characters' },
  { key: 'hasUpper', label: 'Uppercase letter (A-Z)' },
  { key: 'hasLower', label: 'Lowercase letter (a-z)' },
  { key: 'hasNumber', label: 'Number (0-9)' },
  { key: 'hasSpecial', label: 'Special character (!@#$...)' }
];
