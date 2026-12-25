import { describe, expect, it } from 'vitest';
import { readmeUrl, resolveLanguage } from '../demo/language';

describe('demo localization', () => {
  it('takes the first supported browser preference', () => {
    expect(resolveLanguage(null, ['fr', 'zh-Hant-TW', 'en-US'])).toBe('zh');
    expect(resolveLanguage(null, ['en-GB', 'zh-CN'])).toBe('en');
    expect(resolveLanguage(null, ['ZH-cn'])).toBe('zh');
  });
  it('falls back to English', () => {
    expect(resolveLanguage(null, [])).toBe('en');
    expect(resolveLanguage(null, ['it-IT', 'ja'])).toBe('en');
  });
  it('only accepts explicit links for supported languages', () => {
    expect(resolveLanguage('zh', ['en'])).toBe('zh');
    expect(resolveLanguage('en', ['zh'])).toBe('en');
    expect(resolveLanguage('invalid', ['zh'])).toBe('zh');
  });
  it('links to the matching documentation', () => {
    expect(readmeUrl('en')).toMatch(/\/README\.en\.md$/);
    expect(readmeUrl('zh')).toMatch(/\/README\.md$/);
  });
});
