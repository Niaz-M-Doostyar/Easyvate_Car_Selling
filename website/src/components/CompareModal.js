'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, Trophy, Trash2 } from 'lucide-react';
import { formatCurrency } from '@/utils/currency';
import { publicAssetUrl } from '@/utils/publicAssetUrl';

export default function CompareModal({ open, cars = [], onClose, onRemove, onInspect }) {
  if (!open || cars.length === 0) return null;

  const prices = cars.map((c) => Number(c.sellingPrice) || Infinity);
  const lowestPrice = Math.min(...prices);
  const mileages = cars.map((c) => Number(c.mileage) || Infinity);
  const lowestKm = Math.min(...mileages);

  const rows = [
    { label: 'Price', render: (c) => (c.sellingPrice ? formatCurrency(c.sellingPrice, c.sellingPriceCurrency || c.baseCurrency) : 'N/A'), isBest: (c) => Number(c.sellingPrice) === lowestPrice },
    { label: 'Year', render: (c) => c.year || '—' },
    { label: 'Mileage', render: (c) => (c.mileage ? `${Number(c.mileage).toLocaleString()} km` : '—'), isBest: (c) => Number(c.mileage) === lowestKm },
    { label: 'Engine', render: (c) => c.engineType || '—' },
    { label: 'Transmission', render: (c) => c.transmission || '—' },
    { label: 'Fuel Type', render: (c) => c.fuelType || '—' },
    { label: 'Steering', render: (c) => c.steering || '—' },
    { label: 'Body / Category', render: (c) => c.category || '—' },
    { label: 'Color', render: (c) => c.color || '—' },
    { label: 'Status', render: (c) => c.status || '—' },
  ];

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="vm-modal-backdrop"
        onClick={onClose}
      >
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.98 }}
          transition={{ type: 'spring', stiffness: 380, damping: 32 }}
          className="vm-modal-panel"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="vm-modal-head">
            <div>
              <span className="vm-eyebrow" style={{ marginBottom: 6 }}>Side-by-Side Comparison</span>
              <h2 style={{ fontSize: 24, fontWeight: 800 }}>Compare Selected Vehicles ({cars.length})</h2>
            </div>
            <button type="button" className="vm-close-btn" onClick={onClose} aria-label="Close">
              <X size={18} />
            </button>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 580, tableLayout: 'fixed' }}>
              <thead>
                <tr>
                  <th style={{ textAlign: 'start', padding: 12, width: 155, color: 'var(--vm-subtle)', fontSize: 12, textTransform: 'uppercase' }}>
                    Specification
                  </th>
                  {cars.map((car) => {
                    const imgs = car.images || car.allImages || [];
                    const thumb = publicAssetUrl(typeof imgs[0] === 'string' ? imgs[0] : imgs[0]?.path, '/img/cars/car-1.jpg');
                    return (
                      <th key={car.id} style={{ padding: 12, verticalAlign: 'top', textAlign: 'start' }}>
                        <div style={{ background: 'var(--vm-bg)', border: '1px solid var(--vm-line)', borderRadius: 14, padding: 10 }}>
                          <img src={thumb} alt="" style={{ width: '100%', aspectRatio: '16 / 10', objectFit: 'cover', borderRadius: 10, marginBottom: 8 }} />
                          <div style={{ fontSize: 14.5, fontWeight: 800, color: 'var(--vm-ink)' }}>
                            {car.manufacturer} {car.model} {car.year}
                          </div>
                          <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                            <button
                              type="button"
                              className="vm-btn vm-btn-primary"
                              style={{ padding: '6px 10px', fontSize: 11.5, flex: 1 }}
                              onClick={() => {
                                onClose();
                                onInspect(car);
                              }}
                            >
                              Inspect
                            </button>
                            <button
                              type="button"
                              className="vm-btn vm-btn-ghost"
                              style={{ padding: '6px 8px' }}
                              onClick={() => onRemove(car.id)}
                              aria-label="Remove"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.label} style={{ borderTop: '1px solid var(--vm-line)' }}>
                    <td style={{ padding: '12px', fontSize: 13, fontWeight: 700, color: 'var(--vm-muted)' }}>{row.label}</td>
                    {cars.map((car) => {
                      const best = row.isBest && cars.length > 1 && row.isBest(car);
                      return (
                        <td
                          key={car.id}
                          style={{
                            padding: '12px',
                            fontSize: 14,
                            fontWeight: 700,
                            color: best ? 'var(--vm-emerald)' : 'var(--vm-ink)',
                            background: best ? 'var(--vm-emerald-soft)' : 'transparent',
                          }}
                        >
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                            {best && <Trophy size={13} />}
                            {row.render(car)}
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
