'use client';

import { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, ArrowRight, Sparkles } from 'lucide-react';
import { formatCurrency } from '@/utils/currency';
import { publicAssetUrl } from '@/utils/publicAssetUrl';

export default function SpotlightSearch({ open, vehicles = [], onClose, onSelectVehicle }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 40);
      window.__nkLenis?.stop();
    } else {
      window.__nkLenis?.start();
    }
    return () => window.__nkLenis?.start();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const results = useMemo(() => {
    const raw = query.trim().toLowerCase();
    if (!raw) return vehicles.slice(0, 8);

    // Support natural queries like "under 25000" or "toyota 2020"
    const underMatch = raw.match(/(?:under|below|<|max)\s*\$?(\d[\d,]*)/i);
    const maxBudget = underMatch ? Number(underMatch[1].replace(/,/g, '')) : null;
    const tokens = raw
      .replace(/(?:under|below|<|max)\s*\$?\d[\d,]*/gi, '')
      .split(/\s+/)
      .filter(Boolean);

    return vehicles
      .filter((v) => {
        if (maxBudget !== null && Number(v.sellingPrice || 0) > maxBudget) return false;
        const hay = `${v.manufacturer || ''} ${v.model || ''} ${v.year || ''} ${v.fuelType || ''} ${v.transmission || ''} ${v.color || ''} ${v.category || ''}`.toLowerCase();
        return tokens.every((tok) => hay.includes(tok));
      })
      .slice(0, 12);
  }, [query, vehicles]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="vm-modal-backdrop"
          style={{ alignItems: 'flex-start', paddingTop: 'min(10vh, 90px)' }}
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: -16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: 'min(680px, 100%)',
              background: '#ffffff',
              borderRadius: 22,
              border: '1px solid var(--vm-line)',
              boxShadow: '0 32px 90px rgba(15,23,42,0.28)',
              overflow: 'hidden',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 18px', borderBottom: '1px solid var(--vm-line)' }}>
              <Search size={19} style={{ color: 'var(--vm-primary)', flexShrink: 0 }} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search by brand, model, year, or "under 25000"...'
                style={{ flex: 1, border: 'none', outline: 'none', fontSize: 15, fontWeight: 600, background: 'transparent' }}
              />
              <button type="button" className="vm-close-btn" style={{ width: 32, height: 32 }} onClick={onClose}>
                <X size={16} />
              </button>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: '10px 18px', background: 'var(--vm-bg)', borderBottom: '1px solid var(--vm-line)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11.5, fontWeight: 700, color: 'var(--vm-subtle)', marginInlineEnd: 4 }}>
                <Sparkles size={12} style={{ color: 'var(--vm-primary)' }} /> Quick:
              </span>
              {['Toyota', 'Lexus', 'Honda', 'under 20000', 'under 40000'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setQuery(s)}
                  style={{
                    padding: '3px 10px',
                    borderRadius: 999,
                    background: '#ffffff',
                    border: '1px solid var(--vm-line)',
                    fontSize: 11.5,
                    fontWeight: 700,
                    color: 'var(--vm-muted)',
                  }}
                >
                  {s}
                </button>
              ))}
            </div>

            <div style={{ maxHeight: '55vh', overflowY: 'auto', padding: 10 }}>
              {results.length === 0 ? (
                <div style={{ padding: 36, textAlign: 'center', color: 'var(--vm-muted)', fontWeight: 600, fontSize: 14 }}>
                  No matching vehicles found. Try another keyword or budget.
                </div>
              ) : (
                results.map((car) => {
                  const imgs = car.images || car.allImages || [];
                  const thumb = publicAssetUrl(typeof imgs[0] === 'string' ? imgs[0] : imgs[0]?.path, '/img/cars/car-1.jpg');
                  const price = car.sellingPrice
                    ? formatCurrency(car.sellingPrice, car.sellingPriceCurrency || car.baseCurrency)
                    : 'N/A';
                  return (
                    <button
                      key={car.id}
                      type="button"
                      onClick={() => {
                        onClose();
                        onSelectVehicle(car);
                      }}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 12,
                        padding: '10px 12px',
                        borderRadius: 14,
                        textAlign: 'start',
                        transition: 'background-color 0.15s',
                      }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--vm-bg)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                        <img
                          src={thumb}
                          alt=""
                          style={{ width: 64, height: 46, borderRadius: 10, objectFit: 'cover', flexShrink: 0 }}
                        />
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 14.5, fontWeight: 800, color: 'var(--vm-ink)' }}>
                            {car.manufacturer} {car.model} {car.year}
                          </div>
                          <div style={{ fontSize: 12, color: 'var(--vm-subtle)', fontWeight: 600 }}>
                            {car.mileage ? `${Number(car.mileage).toLocaleString()} km` : '—'} • {car.transmission || 'Auto'} • {car.fuelType || 'Petrol'}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
                        <strong style={{ fontSize: 15, color: 'var(--vm-primary)' }} dir="ltr">{price}</strong>
                        <ArrowRight size={15} className="vm-flip-rtl" style={{ color: 'var(--vm-subtle)' }} />
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
