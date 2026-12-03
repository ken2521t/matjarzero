export interface ZatcaPhase1Input {
  sellerName: string;
  vatNumber: string;
  timestampIso: string;
  totalWithVat: string;
  vatAmount: string;
}

function encodeTlvField(tag: number, value: string): Uint8Array {
  const encoder = new TextEncoder();
  const valueBytes = encoder.encode(value);
  // ZATCA Phase 1 TLV uses single-byte length (max 255 bytes per field)
  const clamped = valueBytes.slice(0, 255);
  const field = new Uint8Array(2 + clamped.length);
  field[0] = tag;
  field[1] = clamped.length;
  field.set(clamped, 2);
  return field;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * Encodes ZATCA Phase-1 compliant TLV tags (1..5) into a Base64 string for QR rendering.
 */
export function encodeZatcaTlvBase64(input: ZatcaPhase1Input): string {
  const fields = [
    encodeTlvField(1, input.sellerName.trim() || 'Seller'),
    encodeTlvField(2, input.vatNumber.trim() || '000000000000000'),
    encodeTlvField(3, input.timestampIso.trim()),
    encodeTlvField(4, input.totalWithVat.trim()),
    encodeTlvField(5, input.vatAmount.trim()),
  ];
  const totalLen = fields.reduce((sum, f) => sum + f.length, 0);
  const combined = new Uint8Array(totalLen);
  let offset = 0;
  for (const field of fields) {
    combined.set(field, offset);
    offset += field.length;
  }
  return bytesToBase64(combined);
}

/** Decodes a Base64 ZATCA TLV string back into tag-value pairs (used for verification & preview). */
export function decodeZatcaTlvBase64(base64: string): Record<number, string> {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const decoder = new TextDecoder();
  const result: Record<number, string> = {};
  let i = 0;
  while (i + 2 <= bytes.length) {
    const tag = bytes[i];
    const len = bytes[i + 1];
    const slice = bytes.slice(i + 2, i + 2 + len);
    result[tag] = decoder.decode(slice);
    i += 2 + len;
  }
  return result;
}
