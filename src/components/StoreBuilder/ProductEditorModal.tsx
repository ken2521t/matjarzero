import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Plus, Trash2, X } from 'lucide-react';
import { useDialogLightDismiss } from '../../lib/dialogUtils';
import { tBi } from '../../lib/i18n';
import { compressImageFile } from '../../lib/imageCompress';
import type { CategoryItem, ProductItem, ProductVariant, UiLang } from '../../types/store';

interface ProductEditorModalProps {
  open: boolean;
  lang: UiLang;
  product: ProductItem | null;
  categories: CategoryItem[];
  onClose: () => void;
  onSave: (product: ProductItem) => void;
}

const EMPTY_PRODUCT = (defaultCategoryId: string): ProductItem => ({
  id: `prd_${Date.now().toString(36)}`,
  categoryId: defaultCategoryId,
  nameAr: '',
  nameEn: '',
  descAr: '',
  descEn: '',
  price: 25,
  emoji: '🛍️',
  inStock: true,
  variants: [],
});

export function ProductEditorModal({
  open,
  lang,
  product,
  categories,
  onClose,
  onSave,
}: ProductEditorModalProps) {
  const dlgRef = useRef<HTMLDialogElement>(null);
  useDialogLightDismiss(dlgRef, onClose);

  const [draft, setDraft] = useState<ProductItem>(() =>
    product ?? EMPTY_PRODUCT(categories[0]?.id ?? '')
  );
  const [imgError, setImgError] = useState('');

  useEffect(() => {
    const dlg = dlgRef.current;
    if (!dlg) return;
    if (open) {
      setDraft(
        product
          ? { ...product, variants: product.variants.map((v) => ({ ...v })) }
          : EMPTY_PRODUCT(categories[0]?.id ?? '')
      );
      setImgError('');
      if (!dlg.open) dlg.showModal();
    } else if (dlg.open) {
      dlg.close();
    }
  }, [open, product, categories]);

  async function handleImagePick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setImgError('');
      const compressed = await compressImageFile(file, 640, 0.8);
      setDraft((prev) => ({ ...prev, imageDataUrl: compressed }));
    } catch {
      setImgError(tBi(lang, 'تعذر معالجة الصورة المختارة.', 'Could not process image file.'));
    }
  }

  function addVariant() {
    const next: ProductVariant = {
      id: `var_${Date.now().toString(36)}_${draft.variants.length}`,
      labelAr: '',
      labelEn: '',
      priceDelta: 0,
    };
    setDraft((prev) => ({ ...prev, variants: [...prev.variants, next] }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.nameAr.trim() && !draft.nameEn.trim()) return;
    onSave({
      ...draft,
      nameAr: draft.nameAr.trim() || draft.nameEn.trim(),
      nameEn: draft.nameEn.trim() || draft.nameAr.trim(),
      variants: draft.variants.filter((v) => v.labelAr.trim() || v.labelEn.trim()),
    });
    onClose();
  }

  return (
    <dialog ref={dlgRef} closedby="any" aria-labelledby="prd-modal-title">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '1rem 1.25rem',
          borderBottom: '1px solid var(--border)',
          position: 'sticky',
          top: 0,
          background: 'var(--surface)',
          zIndex: 2,
        }}
      >
        <h1 id="prd-modal-title" style={{ margin: 0, fontSize: '1.1rem' }}>
          {product
            ? tBi(lang, 'تعديل المنتج', 'Edit Product')
            : tBi(lang, 'إضافة منتج جديد', 'Add New Product')}
        </h1>
        <button
          type="button"
          className="btn btn-sm btn-ghost"
          onClick={onClose}
          aria-label={tBi(lang, 'إغلاق', 'Close')}
        >
          <X size={16} />
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ padding: '1.25rem', display: 'grid', gap: '1rem' }}>
        <div className="form-grid-2">
          <div className="field">
            <label htmlFor="prd-name-ar">{tBi(lang, 'اسم المنتج (عربي)', 'Product Name (AR)')}</label>
            <input
              id="prd-name-ar"
              required
              autoFocus
              value={draft.nameAr}
              onChange={(e) => setDraft({ ...draft, nameAr: e.target.value })}
              data-error="prd-name-ar-err"
            />
            <span id="prd-name-ar-err" className="error-msg">
              {tBi(lang, 'يرجى إدخال اسم المنتج.', 'Please enter a product name.')}
            </span>
          </div>

          <div className="field">
            <label htmlFor="prd-name-en">{tBi(lang, 'اسم المنتج (إنجليزي)', 'Product Name (EN)')}</label>
            <input
              id="prd-name-en"
              value={draft.nameEn}
              onChange={(e) => setDraft({ ...draft, nameEn: e.target.value })}
            />
          </div>
        </div>

        <div className="form-grid-2">
          <div className="field">
            <label htmlFor="prd-desc-ar">{tBi(lang, 'الوصف (عربي)', 'Description (AR)')}</label>
            <textarea
              id="prd-desc-ar"
              rows={2}
              value={draft.descAr}
              onChange={(e) => setDraft({ ...draft, descAr: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="prd-desc-en">{tBi(lang, 'الوصف (إنجليزي)', 'Description (EN)')}</label>
            <textarea
              id="prd-desc-en"
              rows={2}
              value={draft.descEn}
              onChange={(e) => setDraft({ ...draft, descEn: e.target.value })}
            />
          </div>
        </div>

        <div className="form-grid-2">
          <div className="field">
            <label htmlFor="prd-cat">{tBi(lang, 'التصنيف', 'Category')}</label>
            <select
              id="prd-cat"
              value={draft.categoryId}
              onChange={(e) => setDraft({ ...draft, categoryId: e.target.value })}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {tBi(lang, c.nameAr, c.nameEn)}
                </option>
              ))}
            </select>
          </div>

          <div className="form-grid-2">
            <div className="field">
              <label htmlFor="prd-price">{tBi(lang, 'السعر', 'Price')}</label>
              <input
                id="prd-price"
                type="number"
                min={0}
                step="0.01"
                required
                value={draft.price}
                onChange={(e) => setDraft({ ...draft, price: Number(e.target.value) })}
              />
            </div>
            <div className="field">
              <label htmlFor="prd-cmp">{tBi(lang, 'السعر قبل الخصم', 'Compare-at Price')}</label>
              <input
                id="prd-cmp"
                type="number"
                min={0}
                step="0.01"
                value={draft.compareAtPrice ?? ''}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    compareAtPrice: e.target.value ? Number(e.target.value) : undefined,
                  })
                }
              />
            </div>
          </div>
        </div>

        <div className="form-grid-2">
          <div className="field">
            <label htmlFor="prd-badge-ar">{tBi(lang, 'شارة مميزة (مثلاً: جديد)', 'Badge Tag (e.g. New)')}</label>
            <input
              id="prd-badge-ar"
              value={draft.badgeAr ?? ''}
              onChange={(e) => setDraft({ ...draft, badgeAr: e.target.value, badgeEn: e.target.value })}
            />
          </div>
          <div className="field">
            <label htmlFor="prd-emoji">{tBi(lang, 'أيقونة بديلة (Emoji)', 'Fallback Emoji')}</label>
            <input
              id="prd-emoji"
              value={draft.emoji ?? '🛍️'}
              onChange={(e) => setDraft({ ...draft, emoji: e.target.value })}
            />
          </div>
        </div>

        {/* Image Uploader */}
        <div className="panel-muted" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            {draft.imageDataUrl ? (
              <img
                src={draft.imageDataUrl}
                alt=""
                style={{ width: 56, height: 56, borderRadius: 12, objectFit: 'cover' }}
              />
            ) : (
              <div
                style={{
                  width: 56,
                  height: 56,
                  borderRadius: 12,
                  background: 'var(--surface)',
                  display: 'grid',
                  placeItems: 'center',
                  fontSize: '1.6rem',
                }}
              >
                {draft.emoji || '🛍️'}
              </div>
            )}
            <div>
              <strong style={{ display: 'block', fontSize: '0.88rem' }}>
                {tBi(lang, 'صورة المنتج (تُضغط تلقائياً بالمتصفح)', 'Product Photo (Auto-compressed)')}
              </strong>
              {imgError && <span style={{ color: 'var(--danger)', fontSize: '0.78rem' }}>{imgError}</span>}
            </div>
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <label className="btn btn-sm btn-ghost" style={{ cursor: 'pointer' }}>
              <ImagePlus size={15} />
              <span>{tBi(lang, 'رفع صورة', 'Upload')}</span>
              <input type="file" accept="image/*" hidden onChange={handleImagePick} />
            </label>
            {draft.imageDataUrl && (
              <button
                type="button"
                className="btn btn-sm btn-danger"
                onClick={() => setDraft({ ...draft, imageDataUrl: undefined })}
              >
                <Trash2 size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Variants */}
        <div className="panel-muted" style={{ display: 'grid', gap: '0.65rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <strong style={{ fontSize: '0.88rem' }}>
              {tBi(lang, 'خيارات / أحجام المنتج (اختياري)', 'Product Variants / Sizes (Optional)')}
            </strong>
            <button type="button" className="btn btn-sm btn-ghost" onClick={addVariant}>
              <Plus size={14} />
              {tBi(lang, 'إضافة خيار', 'Add Option')}
            </button>
          </div>
          {draft.variants.map((v, idx) => (
            <div key={v.id} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 100px auto', gap: '0.5rem', alignItems: 'center' }}>
              <input
                placeholder={tBi(lang, 'مثلاً: 100 مل', 'Option (AR)')}
                value={v.labelAr}
                onChange={(e) => {
                  const next = [...draft.variants];
                  next[idx].labelAr = e.target.value;
                  setDraft({ ...draft, variants: next });
                }}
              />
              <input
                placeholder="Option (EN)"
                value={v.labelEn}
                onChange={(e) => {
                  const next = [...draft.variants];
                  next[idx].labelEn = e.target.value;
                  setDraft({ ...draft, variants: next });
                }}
              />
              <input
                type="number"
                step="0.01"
                placeholder="+Price"
                value={v.priceDelta}
                onChange={(e) => {
                  const next = [...draft.variants];
                  next[idx].priceDelta = Number(e.target.value);
                  setDraft({ ...draft, variants: next });
                }}
              />
              <button
                type="button"
                className="btn btn-sm btn-danger"
                onClick={() =>
                  setDraft({
                    ...draft,
                    variants: draft.variants.filter((x) => x.id !== v.id),
                  })
                }
              >
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>

        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '0.88rem' }}>
          <input
            type="checkbox"
            checked={draft.inStock}
            onChange={(e) => setDraft({ ...draft, inStock: e.target.checked })}
          />
          <span>{tBi(lang, 'متوفر حالياً للطلب', 'Available in Stock')}</span>
        </label>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border)' }}>
          <button type="button" className="btn btn-ghost" onClick={onClose}>
            {tBi(lang, 'إلغاء', 'Cancel')}
          </button>
          <button type="submit" className="btn btn-primary">
            {tBi(lang, 'حفظ المنتج', 'Save Product')}
          </button>
        </div>
      </form>
    </dialog>
  );
}
