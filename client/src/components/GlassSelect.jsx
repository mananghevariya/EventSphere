import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

/**
 * GlassSelect — custom frosted-glass dropdown, responsive & zero native OS styling.
 * Props:
 *   value       : currently selected value
 *   onChange    : (value) => void
 *   options     : [{ value, label }]
 *   placeholder : string shown when no value matched
 *   className   : extra classes on the trigger button
 *   dark        : dark smoked-glass mode for dark modals
 *   pill        : rounded-full pill trigger (for filter bars) vs rounded-xl (for forms)
 *   align       : 'left' | 'right' alignment of dropdown menu
 */
export default function GlassSelect({
  value,
  onChange,
  options = [],
  placeholder = 'Select…',
  className = '',
  dark = false,
  pill = false,
  align = 'left',
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onOut = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onEsc = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onOut);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onOut);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  const selected = options.find((o) => o.value === value);

  const shapeClass = pill ? 'rounded-full px-4 py-2.5' : 'rounded-xl px-3.5 py-2.5';

  const triggerBase = dark
    ? `bg-white/8 border ${open ? 'border-[#f07446] bg-white/12' : 'border-white/14 hover:bg-white/12'} text-white`
    : `glass-input ${open ? '!bg-white/95 !border-[#d9582b] shadow-[0_0_0_3px_rgba(217,88,43,0.14)]' : 'hover:border-[#d9582b]/50'}`;

  const listBase = dark
    ? 'bg-[#1d140d] border border-white/18 shadow-[0_24px_56px_-10px_rgba(10,6,2,0.92)]'
    : 'bg-[#fcfaf7]/96 backdrop-blur-2xl border border-white/85 shadow-[0_24px_54px_-12px_rgba(32,20,10,0.34)]';

  const alignClass = align === 'right' ? 'right-0' : 'left-0';

  return (
    <div ref={ref} className={`relative w-full ${open ? 'z-50' : 'z-10'}`}>
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen((p) => !p)}
        className={`w-full flex items-center justify-between gap-2 text-sm font-medium text-left transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#d9582b]/50 ${shapeClass} ${triggerBase} ${className}`}
      >
        <span className={`truncate ${selected ? '' : dark ? 'text-white/40' : 'text-[#8a8279]'}`}>
          {selected ? selected.label : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''} ${
            dark ? 'text-white/60' : 'text-[#5d554d]'
          }`}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.ul
            role="listbox"
            data-lenis-prevent
            initial={{ opacity: 0, y: -6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.97 }}
            transition={{ duration: 0.15, ease: [0.165, 0.84, 0.44, 1] }}
            className={`absolute ${alignClass} z-50 min-w-full w-full sm:w-max sm:min-w-full sm:max-w-[260px] mt-1.5 rounded-2xl p-1.5 space-y-0.5 overflow-y-auto ${listBase}`}
            style={{ maxHeight: '240px' }}
          >
            {options.map((opt) => {
              const isActive = opt.value === value;
              return (
                <li key={opt.value} role="option" aria-selected={isActive}>
                  <button
                    type="button"
                    onClick={() => {
                      onChange(opt.value);
                      setOpen(false);
                    }}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-[13px] font-medium text-left transition-colors cursor-pointer whitespace-nowrap focus:outline-none ${
                      isActive
                        ? dark
                          ? 'bg-[#d9582b] text-white font-semibold'
                          : 'bg-[#171411] text-white font-semibold'
                        : dark
                        ? 'text-white/85 hover:bg-white/10'
                        : 'text-[#2f2a25] hover:bg-[#281e14]/8'
                    }`}
                  >
                    <span className="truncate">{opt.label}</span>
                    {isActive && <Check className="w-3.5 h-3.5 shrink-0 text-white" />}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
