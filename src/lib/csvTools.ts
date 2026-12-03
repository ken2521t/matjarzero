import type { CategoryItem, ProductItem } from '../types/store';

function escapeCsvCell(val: string | number | boolean | undefined): string {
  const str = String(val ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/** Exports products to UTF-8 BOM CSV so Arabic renders cleanly in Microsoft Excel. */
export function exportProductsToCsv(
  products: ProductItem[],
  categories: CategoryItem[]
): string {
  const catMap = new Map(categories.map((c) => [c.id, c]));
  const header = [
    'category_ar',
    'category_en',
    'name_ar',
    'name_en',
    'desc_ar',
    'desc_en',
    'price',
    'compare_at_price',
    'in_stock',
    'emoji',
  ];
  const rows = products.map((p) => {
    const cat = catMap.get(p.categoryId);
    return [
      cat?.nameAr ?? 'عام',
      cat?.nameEn ?? 'General',
      p.nameAr,
      p.nameEn,
      p.descAr,
      p.descEn,
      p.price,
      p.compareAtPrice ?? '',
      p.inStock ? 'yes' : 'no',
      p.emoji ?? '',
    ]
      .map(escapeCsvCell)
      .join(',');
  });
  return '\uFEFF' + [header.join(','), ...rows].join('\r\n');
}

function parseCsvLines(raw: string): string[][] {
  const text = raw.replace(/^\uFEFF/, '');
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ',') {
        row.push(cell.trim());
        cell = '';
      } else if (ch === '\r' || ch === '\n') {
        if (ch === '\r' && text[i + 1] === '\n') i++;
        row.push(cell.trim());
        if (row.some((c) => c.length > 0)) rows.push(row);
        row = [];
        cell = '';
      } else {
        cell += ch;
      }
    }
  }
  row.push(cell.trim());
  if (row.some((c) => c.length > 0)) rows.push(row);
  return rows;
}

export interface CsvImportResult {
  categories: CategoryItem[];
  products: ProductItem[];
}

/** Parses uploaded product CSV and builds clean CategoryItem & ProductItem records. */
export function importProductsFromCsv(
  csvText: string,
  existingCategories: CategoryItem[]
): CsvImportResult {
  const rows = parseCsvLines(csvText);
  if (rows.length < 2) return { categories: existingCategories, products: [] };

  const headers = rows[0].map((h) => h.toLowerCase().trim());
  const idx = (key: string, fallbackIdx: number): number => {
    const found = headers.indexOf(key);
    return found >= 0 ? found : fallbackIdx;
  };

  const categories = [...existingCategories];
  const findOrCreateCat = (nameAr: string, nameEn: string): string => {
    const normAr = (nameAr || 'منتجات').trim();
    const normEn = (nameEn || normAr).trim();
    const match = categories.find(
      (c) => c.nameAr === normAr || c.nameEn.toLowerCase() === normEn.toLowerCase()
    );
    if (match) return match.id;
    const id = `cat_${Date.now().toString(36)}_${categories.length}`;
    categories.push({ id, nameAr: normAr, nameEn: normEn });
    return id;
  };

  const products: ProductItem[] = [];
  for (let r = 1; r < rows.length; r++) {
    const cols = rows[r];
    const nameAr = cols[idx('name_ar', 2)] ?? '';
    const nameEn = cols[idx('name_en', 3)] ?? nameAr;
    if (!nameAr && !nameEn) continue;

    const catAr = cols[idx('category_ar', 0)] ?? 'عام';
    const catEn = cols[idx('category_en', 1)] ?? 'General';
    const priceRaw = parseFloat(cols[idx('price', 6)] ?? '0');
    const compareRaw = parseFloat(cols[idx('compare_at_price', 7)] ?? '');
    const stockRaw = (cols[idx('in_stock', 8)] ?? 'yes').toLowerCase();

    products.push({
      id: `prd_${Date.now().toString(36)}_${r}`,
      categoryId: findOrCreateCat(catAr, catEn),
      nameAr: nameAr || nameEn,
      nameEn: nameEn || nameAr,
      descAr: cols[idx('desc_ar', 4)] ?? '',
      descEn: cols[idx('desc_en', 5)] ?? '',
      price: Number.isFinite(priceRaw) && priceRaw >= 0 ? priceRaw : 0,
      compareAtPrice:
        Number.isFinite(compareRaw) && compareRaw > priceRaw ? compareRaw : undefined,
      inStock: stockRaw !== 'no' && stockRaw !== 'false' && stockRaw !== '0',
      emoji: cols[idx('emoji', 9)] || '🛍️',
      variants: [],
    });
  }

  return { categories, products };
}
