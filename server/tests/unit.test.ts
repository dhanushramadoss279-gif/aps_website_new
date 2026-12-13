import { describe, it, expect } from 'vitest';
import { normalizeIndianMobile, enquiryInput } from '../src/lib/validation.js';
import { toCsv } from '../src/lib/csv.js';
import { sniffImage } from '../src/lib/storage.js';

describe('mobile validation', () => {
  it.each([
    ['9876543210', '+919876543210'],
    ['+91 98765 43210', '+919876543210'],
    ['09876543210', '+919876543210'],
    ['91-98765-43210', '+919876543210'],
  ])('accepts %s', (i, o) => expect(normalizeIndianMobile(i)).toBe(o));
  it.each(['12345', '5876543210', '98765432101', 'abcdefghij', ''])('rejects %s', (i) =>
    expect(normalizeIndianMobile(i)).toBeNull(),
  );
});

describe('enquiry schema', () => {
  it('rejects honeypot', () => {
    expect(enquiryInput.safeParse({ name: 'Ravi', mobile: '9876543210', website: 'x' }).success).toBe(false);
  });
  it('allows empty email and normalises mobile', () => {
    const r = enquiryInput.parse({ name: 'Ravi', mobile: '98765 43210', email: '' });
    expect(r.mobile).toBe('+919876543210');
    expect(r.source).toBe('contact');
  });
  it('rejects bad email', () => {
    expect(enquiryInput.safeParse({ name: 'Ravi', mobile: '9876543210', email: 'nope' }).success).toBe(false);
  });
});

describe('csv', () => {
  it('escapes quotes and blocks formulas but keeps phone numbers', () => {
    const csv = toCsv(['a', 'b', 'c'], [['=HYPERLINK("x")', 'he said "hi", ok', '+919876543210']]);
    expect(csv).toContain(`"'=HYPERLINK(""x"")"`);
    expect(csv).toContain('"he said ""hi"", ok"');
    expect(csv).toContain(',+919876543210');
  });
});

describe('image sniffing', () => {
  it('detects png/jpg and rejects others', () => {
    expect(sniffImage(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]))?.ext).toBe('png');
    expect(sniffImage(Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0, 0, 0, 0, 0, 0, 0, 0]))?.ext).toBe('jpg');
    expect(sniffImage(Buffer.from('<?php echo 1; ?>   '))).toBeNull();
  });
});
