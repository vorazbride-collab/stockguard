import { describe, expect, it } from 'vitest';
import { InventoryCsvError, parseInventoryCsv } from './inventory-csv.js';
const now = new Date('2026-12-21T12:00:00.000Z');
const header = 'sku,location_id,available,source_timestamp';
describe('parseInventoryCsv', () => {
    it('parses deterministic UTF-8 CSV, including quoted fields and CRLF', () => {
        const csv = `${header}\r\n"SKU,1",loc-1,12,2026-12-21T11:59:00.000Z\r\n`;
        const [row] = parseInventoryCsv(new TextEncoder().encode(csv), { now });
        expect(row).toEqual({
            sku: 'SKU,1',
            locationId: 'loc-1',
            available: 12,
            sourceTimestamp: new Date('2026-12-21T11:59:00.000Z'),
        });
    });
    it('rejects missing headers, malformed rows, and duplicate SKU/location pairs', () => {
        expect(() => parseInventoryCsv('sku,location_id,available\nA,L,1')).toThrowError(InventoryCsvError);
        expect(() => parseInventoryCsv(`${header}\nA,L,1`)).toThrow(/Expected 4 columns/);
        expect(() => parseInventoryCsv(`${header}\nA,L,1,2026-12-21T11:00:00Z\nA,L,2,2026-12-21T11:01:00Z`, { now })).toThrow(/Duplicate SKU/);
        expect(() => parseInventoryCsv(`${header}\n"A,L,1,2026-12-21T11:00:00Z`, { now })).toThrow(/Unclosed quoted field/);
    });
    it('rejects non-integer quantities and formula-prefixed cells', () => {
        expect(() => parseInventoryCsv(`${header}\nA,L,1.5,2026-12-21T11:00:00Z`, { now })).toThrow(/must be an integer/);
        expect(() => parseInventoryCsv(`${header}\n=IMPORT,L,1,2026-12-21T11:00:00Z`, { now })).toThrow(/Formula-prefixed/);
        expect(() => parseInventoryCsv(`${header}\nA,L,+1,2026-12-21T11:00:00Z`, { now })).toThrow(/Formula-prefixed/);
    });
    it('rejects future timestamps and invalid UTF-8', () => {
        expect(() => parseInventoryCsv(`${header}\nA,L,1,2026-12-21T12:00:00.001Z`, { now })).toThrow(/future/);
        expect(() => parseInventoryCsv(new Uint8Array([0xc3, 0x28]), { now })).toThrow(/UTF-8/);
    });
});
