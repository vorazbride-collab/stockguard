const REQUIRED_HEADERS = ['sku', 'location_id', 'available', 'source_timestamp'] as const;

type RequiredHeader = (typeof REQUIRED_HEADERS)[number];

export type InventoryImportRow = {
  sku: string;
  locationId: string;
  available: number;
  sourceTimestamp: Date;
};

export type ParseInventoryCsvOptions = {
  now?: Date;
};

export type InventoryCsvErrorCode =
  | 'invalid_utf8'
  | 'malformed_csv'
  | 'invalid_headers'
  | 'invalid_cell'
  | 'duplicate_row'
  | 'invalid_quantity'
  | 'invalid_timestamp'
  | 'future_timestamp';

export class InventoryCsvError extends Error {
  readonly code: InventoryCsvErrorCode;
  readonly row: number | undefined;
  readonly column: string | undefined;

  constructor(code: InventoryCsvErrorCode, message: string, row?: number, column?: string) {
    super(message);
    this.name = 'InventoryCsvError';
    this.code = code;
    this.row = row;
    this.column = column;
  }
}

type ParsedCsvRow = {
  values: string[];
  line: number;
};

function decodeUtf8(input: string | Uint8Array): string {
  if (typeof input === 'string') return input;

  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(input);
  } catch {
    throw new InventoryCsvError('invalid_utf8', 'CSV input is not valid UTF-8');
  }
}

function parseCsv(input: string): ParsedCsvRow[] {
  const rows: ParsedCsvRow[] = [];
  let values: string[] = [];
  let field = '';
  let inQuotes = false;
  let afterClosingQuote = false;
  let line = 1;
  let rowLine = 1;
  let hasContent = false;

  const finishRow = () => {
    if (!hasContent && values.length === 0 && field === '') {
      throw new InventoryCsvError('malformed_csv', `Empty row at line ${line}`, line);
    }
    values.push(field);
    rows.push({ values, line: rowLine });
    values = [];
    field = '';
    hasContent = false;
    rowLine = line + 1;
  };

  for (let index = 0; index < input.length; index += 1) {
    const character = input[index];
    if (character === undefined) continue;

    if (inQuotes) {
      if (character === '"') {
        if (input[index + 1] === '"') {
          field += '"';
          index += 1;
        } else {
          inQuotes = false;
          afterClosingQuote = true;
        }
      } else {
        field += character;
        if (character === '\n') line += 1;
      }
      hasContent = true;
      continue;
    }

    if (afterClosingQuote) {
      if (character === ',') {
        values.push(field);
        field = '';
        afterClosingQuote = false;
        hasContent = true;
        continue;
      }
      if (character !== '\r' && character !== '\n') {
        throw new InventoryCsvError('malformed_csv', `Unexpected character after closing quote at line ${line}`, line);
      }
      afterClosingQuote = false;
    }

    if (character === '"') {
      if (field.length !== 0) {
        throw new InventoryCsvError('malformed_csv', `Unexpected quote at line ${line}`, line);
      }
      inQuotes = true;
      hasContent = true;
    } else if (character === ',') {
      values.push(field);
      field = '';
      hasContent = true;
    } else if (character === '\n' || character === '\r') {
      if (character === '\r' && input[index + 1] === '\n') index += 1;
      finishRow();
      line += 1;
    } else {
      field += character;
      hasContent = true;
    }
  }

  if (inQuotes) {
    throw new InventoryCsvError('malformed_csv', `Unclosed quoted field at line ${line}`, line);
  }
  if (afterClosingQuote || hasContent || values.length > 0 || field.length > 0) finishRow();
  return rows;
}

function formulaPrefixed(value: string): boolean {
  return /^\s*[=+\-@]/u.test(value);
}

function requiredHeaderIndex(headers: string[]): Record<RequiredHeader, number> {
  const indices = {} as Record<RequiredHeader, number>;
  const seen = new Set<string>();

  headers.forEach((header, index) => {
    const normalized = index === 0 ? header.replace(/^\uFEFF/u, '') : header;
    if (seen.has(normalized)) {
      throw new InventoryCsvError('invalid_headers', `Duplicate header: ${normalized}`, 1, normalized);
    }
    seen.add(normalized);
    if ((REQUIRED_HEADERS as readonly string[]).includes(normalized)) {
      indices[normalized as RequiredHeader] = index;
    }
  });

  const missing = REQUIRED_HEADERS.find((header) => indices[header] === undefined);
  if (missing) throw new InventoryCsvError('invalid_headers', `Missing required header: ${missing}`, 1, missing);
  return indices;
}

function cell(row: ParsedCsvRow, headers: Record<RequiredHeader, number>, header: RequiredHeader): string {
  const value = row.values[headers[header]];
  if (value === undefined) {
    throw new InventoryCsvError('malformed_csv', `Missing value for ${header}`, row.line, header);
  }
  if (formulaPrefixed(value)) {
    throw new InventoryCsvError('invalid_cell', `Formula-prefixed cell in ${header}`, row.line, header);
  }
  return value.trim();
}

export function parseInventoryCsv(input: string | Uint8Array, options: ParseInventoryCsvOptions = {}): InventoryImportRow[] {
  const rows = parseCsv(decodeUtf8(input));
  if (rows.length === 0) throw new InventoryCsvError('invalid_headers', 'CSV must contain a header row', 1);

  const headerRow = rows[0];
  if (!headerRow) throw new InventoryCsvError('invalid_headers', 'CSV must contain a header row', 1);
  const headers = requiredHeaderIndex(headerRow.values);
  const now = options.now ?? new Date();
  if (Number.isNaN(now.getTime())) throw new TypeError('options.now must be a valid Date');

  const seen = new Set<string>();
  return rows.slice(1).map((row) => {
    if (row.values.length !== headerRow.values.length) {
      throw new InventoryCsvError('malformed_csv', `Expected ${headerRow.values.length} columns, got ${row.values.length}`, row.line);
    }

    const sku = cell(row, headers, 'sku');
    const locationId = cell(row, headers, 'location_id');
    const availableText = cell(row, headers, 'available');
    const timestampText = cell(row, headers, 'source_timestamp');
    if (!sku || !locationId) throw new InventoryCsvError('invalid_cell', 'SKU and location_id are required', row.line);

    if (!/^\d+$/u.test(availableText)) {
      throw new InventoryCsvError('invalid_quantity', `available must be an integer: ${availableText}`, row.line, 'available');
    }
    const available = Number(availableText);
    if (!Number.isSafeInteger(available)) {
      throw new InventoryCsvError('invalid_quantity', `available is outside the safe integer range: ${availableText}`, row.line, 'available');
    }

    if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,3})?(?:Z|[+-]\d{2}:\d{2})$/u.test(timestampText)) {
      throw new InventoryCsvError('invalid_timestamp', `Invalid source_timestamp: ${timestampText}`, row.line, 'source_timestamp');
    }
    const sourceTimestamp = new Date(timestampText);
    if (Number.isNaN(sourceTimestamp.getTime())) {
      throw new InventoryCsvError('invalid_timestamp', `Invalid source_timestamp: ${timestampText}`, row.line, 'source_timestamp');
    }
    if (sourceTimestamp.getTime() > now.getTime()) {
      throw new InventoryCsvError('future_timestamp', 'source_timestamp cannot be in the future', row.line, 'source_timestamp');
    }

    const key = `${sku}\u0000${locationId}`;
    if (seen.has(key)) throw new InventoryCsvError('duplicate_row', `Duplicate SKU/location row: ${sku}/${locationId}`, row.line);
    seen.add(key);
    return { sku, locationId, available, sourceTimestamp };
  });
}

export { REQUIRED_HEADERS };
