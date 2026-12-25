import { useMemo, useState } from 'react';
import { buildLabelsHtml, fitLabelText, printThermalLabels, type LabelPaper, type PrintableLabel } from '../lib/printLabels';

interface LabelDraft {
  qrValue: string;
  qrId: string;
  productName: string;
  itemCode: string;
  batchNumber: string;
  uspNumber: string;
  manufacturingDate: string;
  size: string;
  mrp: string;
  manufacturer: string;
  address: string;
  email: string;
  website: string;
  helpline: string;
  footer: string;
}

const INITIAL_LABEL: LabelDraft = {
  qrValue: 'https://example.com/verify/TEST-100100',
  qrId: 'TEST-100100',
  productName: 'Premium Interior Emulsion',
  itemCode: 'ACM-INT-001',
  batchNumber: 'BATCH-2026-001',
  uspNumber: 'USP-100100',
  manufacturingDate: '25-Dec-2026',
  size: '20 L',
  mrp: '4,999',
  manufacturer: 'Acme Paints Pvt. Ltd.',
  address: 'Plot 12, Industrial Estate, Pune, Maharashtra 411019',
  email: 'support@example.com',
  website: 'www.example.com',
  helpline: '+91 1800 123 4567',
  footer: 'For testing only',
};

const PAPER: LabelPaper = {
  width: 100,
  height: 100,
  columns: 1,
  rollWidth: 100,
  rotate: false,
};

const FIELD_ROWS: { key: keyof LabelDraft; label: string; wide?: boolean }[] = [
  { key: 'qrValue', label: 'QR code content', wide: true },
  { key: 'qrId', label: 'QR ID' },
  { key: 'productName', label: 'Product name' },
  { key: 'itemCode', label: 'Item code' },
  { key: 'batchNumber', label: 'Batch number' },
  { key: 'uspNumber', label: 'USP number' },
  { key: 'manufacturingDate', label: 'Manufacturing date' },
  { key: 'size', label: 'Size / quantity' },
  { key: 'mrp', label: 'MRP' },
  { key: 'manufacturer', label: 'Manufacturer' },
  { key: 'address', label: 'Address', wide: true },
  { key: 'email', label: 'Email' },
  { key: 'website', label: 'Website' },
  { key: 'helpline', label: 'Helpline' },
  { key: 'footer', label: 'Extra footer note', wide: true },
];

function makePrintableLabel(draft: LabelDraft): PrintableLabel {
  return {
    qrValue: draft.qrValue,
    rows: [
      ['QR ID', draft.qrId],
      ['Product Name', draft.productName],
      ['Item Code', draft.itemCode, 'Batch No', draft.batchNumber],
      ['USP No', draft.uspNumber, 'Mfg Date', draft.manufacturingDate],
      ['Size / Qty', draft.size, 'MRP', draft.mrp ? `₹${draft.mrp}` : '—'],
      ['Manufactured By', draft.manufacturer],
      ['Address', draft.address],
      ['Email', draft.email],
      ['Website', draft.website],
      ['Helpline', draft.helpline],
    ],
    footer: draft.footer || undefined,
  };
}

function LabelPreview({ label, rotate }: { label: PrintableLabel; rotate: boolean }) {
  const paper = useMemo(() => ({ ...PAPER, rotate }), [rotate]);
  const html = useMemo(() => buildLabelsHtml([label], paper), [label, paper]);

  return (
    <div className="print-test-preview-frame">
      <iframe
        title="100 by 100 millimeter label preview"
        srcDoc={html}
        onLoad={(event) => {
          const doc = event.currentTarget.contentDocument;
          if (doc) fitLabelText(doc, 100, 100);
        }}
      />
    </div>
  );
}

export default function PrintTestPage() {
  const [draft, setDraft] = useState(INITIAL_LABEL);
  const [copies, setCopies] = useState('1');
  const [rotate, setRotate] = useState(false);
  const label = useMemo(() => makePrintableLabel(draft), [draft]);
  const isCopyCountValid = /^\d+$/.test(copies) && Number(copies) >= 1 && Number(copies) <= 100;
  const paper = useMemo(() => ({ ...PAPER, rotate }), [rotate]);

  function print(count: number) {
    if (!window.confirm(`Print ${count} ${count === 1 ? 'label' : 'labels'} on 100 × 100 mm stock${rotate ? ' (rotated 90°)' : ''}? Confirm the matching paper size in your printer settings.`)) {
      return;
    }
    printThermalLabels(Array.from({ length: count }, () => label), paper);
  }

  return (
    <main className="print-test-page">
      <header className="print-test-header">
        <div>
          <div className="print-test-eyebrow">ACMEPAINT · PRINT LAB</div>
          <h1>100 × 100 mm label test</h1>
          <p>Prepare, preview, and test-print a product label. No account or production data required.</p>
        </div>
        <span className="print-test-size-badge">100 × 100 mm · 1 across</span>
      </header>

      <div className="print-test-layout">
        <section className="print-test-card">
          <div className="print-test-card-heading">
            <div>
              <h2>Label content</h2>
              <p>Change any field and the label preview updates immediately.</p>
            </div>
            <button type="button" className="print-test-reset" onClick={() => setDraft(INITIAL_LABEL)}>
              Reset sample
            </button>
          </div>

          <div className="print-test-fields">
            {FIELD_ROWS.map(({ key, label: fieldLabel, wide }) => (
              <label className={wide ? 'print-test-field is-wide' : 'print-test-field'} key={key}>
                <span>{fieldLabel}</span>
                <input
                  type="text"
                  value={draft[key]}
                  onChange={(event) => setDraft((current) => ({ ...current, [key]: event.target.value }))}
                />
              </label>
            ))}
          </div>
        </section>

        <aside className="print-test-card print-test-controls">
          <div className="print-test-card-heading">
            <div>
              <h2>Print setup</h2>
              <p>Physical label size is fixed to 100 × 100 mm.</p>
            </div>
          </div>

          <div className="print-test-orientation">
            <span className="print-test-control-label">Design orientation</span>
            <div className="print-test-toggle-group" role="group" aria-label="100 by 100 millimeter label orientation">
              <button type="button" aria-pressed={!rotate} className={!rotate ? 'is-selected' : ''} onClick={() => setRotate(false)}>
                Normal
              </button>
              <button type="button" aria-pressed={rotate} className={rotate ? 'is-selected' : ''} onClick={() => setRotate(true)}>
                Rotate 90°
              </button>
            </div>
            <small>Choose the layout that matches how your label roll is loaded.</small>
          </div>

          <label className="print-test-field print-test-copies">
            <span>Number of labels (1–100)</span>
            <input
              type="number"
              min="1"
              max="100"
              step="1"
              value={copies}
              aria-invalid={!isCopyCountValid}
              onChange={(event) => setCopies(event.target.value)}
            />
            {!isCopyCountValid && <small>Enter a whole number from 1 to 100.</small>}
          </label>

          <div className="print-test-actions">
            <button type="button" className="print-test-primary" disabled={!isCopyCountValid} onClick={() => print(Number(copies))}>
              Print {isCopyCountValid ? `${copies} ${Number(copies) === 1 ? 'label' : 'labels'}` : 'labels'}
            </button>
            <button type="button" className="print-test-secondary" onClick={() => print(1)}>
              Test print (1 label)
            </button>
          </div>

          <div className="print-test-note">
            <strong>Before printing</strong>
            <p>In the browser print dialog, select your label printer, set paper to 100 × 100 mm, use 100% scale, and disable extra margins or fit-to-page scaling.</p>
          </div>
        </aside>

        <section className="print-test-card print-test-preview-card">
          <div className="print-test-card-heading">
            <div>
              <h2>Live label preview</h2>
              <p>Preview at the correct 1:1 aspect ratio. Print output uses millimeter page sizing.</p>
            </div>
            <span className="print-test-preview-tag">1 label / row</span>
          </div>
          <LabelPreview label={label} rotate={rotate} />
        </section>
      </div>
      <footer className="print-test-footer">Test mode · Labels are generated locally in your browser and are not saved.</footer>
    </main>
  );
}
