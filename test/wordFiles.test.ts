import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { isWordFile, readWordFile } from '../src/main/wordFiles';

describe('wordFiles', () => {
  it('accepts only Word extensions', () => {
    expect(isWordFile('C:\\x\\a.DOCX')).toBe(true);
    expect(isWordFile('a.docm')).toBe(true);
    expect(isWordFile('a.pdf')).toBe(false);
    expect(isWordFile(42)).toBe(false);
  });
  it('reads a file, and reports other types and missing files', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'idocx-'));
    try {
      writeFileSync(join(dir, 'a.docx'), 'x');
      expect(await readWordFile(join(dir, 'a.docx'))).toMatchObject({ ok: true });
      expect(await readWordFile(join(dir, 'a.txt'))).toEqual({ ok: false, reason: 'type' });
      expect(await readWordFile(join(dir, 'b.docx'))).toEqual({ ok: false, reason: 'missing' });
    } finally { rmSync(dir, { recursive: true, force: true }); }
  });
});
