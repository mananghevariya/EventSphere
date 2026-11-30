/**
 * Indian 10-digit mobile number validation (starts with 6, 7, 8, or 9; optional +91 prefix).
 */
export function normalizeIndianPhone(value = '') {
  const cleaned = value.replace(/[\s-]/g, '');
  if (cleaned.startsWith('+91')) return cleaned.slice(3);
  if (cleaned.startsWith('91') && cleaned.length === 12) return cleaned.slice(2);
  return cleaned;
}

export function validateIndianPhone(value = '', { required = false } = {}) {
  const trimmed = value.trim();
  if (!trimmed) {
    return required ? 'Mobile number is required' : '';
  }
  const digits = normalizeIndianPhone(trimmed);
  if (!/^[6-9]\d{9}$/.test(digits)) {
    return 'Enter a valid 10-digit Indian mobile number (starts with 6, 7, 8, or 9)';
  }
  return '';
}

export function validateEmail(value = '') {
  const trimmed = value.trim();
  if (!trimmed) return 'Email address is required';
  if (!/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(trimmed)) {
    return 'Enter a valid email address (e.g. name@domain.com)';
  }
  return '';
}

export function validatePassword(value = '', { isRegister = false } = {}) {
  if (!value) return 'Password is required';
  if (value.length < 6) return 'Password must be at least 6 characters';
  if (isRegister && !/(?=.*[A-Za-z])(?=.*\d)/.test(value)) {
    return 'Password must include at least 1 letter and 1 number';
  }
  return '';
}
