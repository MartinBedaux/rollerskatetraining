import {
  PASSWORD_POLICY,
  getPasswordLength,
  isPasswordLengthValid,
} from './password-policy.js';

describe('PasswordPolicy', () => {
  describe('getPasswordLength', () => {
    it('should return the correct length for regular characters', () => {
      expect(getPasswordLength('abcdefghij')).toBe(10);
    });

    it('should count Unicode characters as one code point', () => {
      expect(getPasswordLength('😀')).toBe(1);
    });

    it('should count multiple Unicode characters correctly', () => {
      expect(getPasswordLength('😀😀😀')).toBe(3);
    });

    it('should return zero for an empty password', () => {
      expect(getPasswordLength('')).toBe(0);
    });
  });

  describe('isPasswordLengthValid', () => {
    it('should accept a password at the minimum length', () => {
      const password = 'a'.repeat(PASSWORD_POLICY.minLength);

      expect(isPasswordLengthValid(password)).toBe(true);
    });

    it('should accept a password at the maximum length', () => {
      const password = 'a'.repeat(PASSWORD_POLICY.maxLength);

      expect(isPasswordLengthValid(password)).toBe(true);
    });

    it('should reject a password below the minimum length', () => {
      const password = 'a'.repeat(PASSWORD_POLICY.minLength - 1);

      expect(isPasswordLengthValid(password)).toBe(false);
    });

    it('should reject a password above the maximum length', () => {
      const password = 'a'.repeat(PASSWORD_POLICY.maxLength + 1);

      expect(isPasswordLengthValid(password)).toBe(false);
    });

    it('should accept a password containing Unicode characters', () => {
      const password = '😀'.repeat(PASSWORD_POLICY.minLength);

      expect(isPasswordLengthValid(password)).toBe(true);
    });
  });
});
