// SPDX-License-Identifier: AGPL-3.0-only
import { describe, expect, it } from 'vitest';
import { isolate, listSeparator } from './bidi.ts';

const walled = (value: string) => `\u2068${value}\u2069`;

describe('isolate', () => {
  it('walls off a value that runs the other way than the page', () => {
    expect(isolate('שמש', 'ltr')).toBe(walled('שמש'));
    expect(isolate('قمر', 'ltr')).toBe(walled('قمر'));
    expect(isolate('BCDFG', 'rtl')).toBe(walled('BCDFG'));
    expect(isolate('海', 'rtl')).toBe(walled('海'));
  });

  it('leaves a value that runs the page’s way, and a number, as they are', () => {
    expect(isolate('ocean', 'ltr')).toBe('ocean');
    expect(isolate('Аня', 'ltr')).toBe('Аня');
    expect(isolate('שמש', 'rtl')).toBe('שמש');
    expect(isolate('12', 'rtl')).toBe('12');
    expect(isolate('12', 'ltr')).toBe('12');
  });
});

describe('listSeparator', () => {
  it('is a comma and a space, or the script’s own', () => {
    expect(listSeparator('en')).toBe(', ');
    expect(listSeparator('ja')).toBe('、');
    expect(listSeparator('ar')).toBe('، ');
  });
});
