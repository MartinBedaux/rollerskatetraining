import { getPort } from './port.config.js';

describe('getPort', () => {
  it('should use the default port when PORT is missing', () => {
    expect(getPort({})).toBe(3001);
  });

  it('should use the default port when PORT is empty', () => {
    expect(getPort({ PORT: '' })).toBe(3001);
  });

  it('should use the default port when PORT contains only whitespace', () => {
    expect(getPort({ PORT: '   ' })).toBe(3001);
  });

  it('should parse a valid port', () => {
    expect(getPort({ PORT: '4000' })).toBe(4000);
  });

  it('should trim whitespace around a valid port', () => {
    expect(getPort({ PORT: ' 4000 ' })).toBe(4000);
  });

  it('should accept the minimum valid port', () => {
    expect(getPort({ PORT: '1' })).toBe(1);
  });

  it('should accept the maximum valid port', () => {
    expect(getPort({ PORT: '65535' })).toBe(65535);
  });

  it.each(['abc', '-1', '+1', '1.5', '1e3', '0x10'])(
    'should reject an invalid port: %s',
    (port) => {
      expect(() => getPort({ PORT: port })).toThrow(
        'PORT must be an integer between 1 and 65535',
      );
    },
  );

  it('should reject port zero', () => {
    expect(() => getPort({ PORT: '0' })).toThrow(
      'PORT must be an integer between 1 and 65535',
    );
  });

  it('should reject a port above 65535', () => {
    expect(() => getPort({ PORT: '65536' })).toThrow(
      'PORT must be an integer between 1 and 65535',
    );
  });

  it('should reject an integer outside the safe integer range', () => {
    expect(() => getPort({ PORT: '9007199254740992' })).toThrow(
      'PORT must be an integer between 1 and 65535',
    );
  });
});
