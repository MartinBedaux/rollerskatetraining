import { getAppName } from './app-name.config.js';

describe('getAppName', () => {
  it('should return the configured app name', () => {
    expect(getAppName({ APP_NAME: 'Rollerskatetraining' })).toBe(
      'Rollerskatetraining',
    );
  });

  it('should trim whitespace', () => {
    expect(getAppName({ APP_NAME: ' Rollerskatetraining ' })).toBe(
      'Rollerskatetraining',
    );
  });

  it.each([undefined, '', '   '])(
    'should reject missing or empty APP_NAME',
    (value) => {
      expect(() => getAppName({ APP_NAME: value })).toThrow(
        'APP_NAME environment variable is required',
      );
    },
  );
});
