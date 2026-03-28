import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Calendar, ChevronDown } from 'lucide-react';
import { format, subDays, startOfMonth, endOfMonth, startOfWeek, endOfWeek } from 'date-fns';
import { clsx } from 'clsx';

export interface DateRange {
  startDate: string;
  endDate: string;
  label?: string;
}

interface DateRangePickerProps {
  value?: DateRange;
  onChange: (range: DateRange) => void;
  className?: string;
}

const PRESETS = [
  { label: 'Bugun', getValue: () => ({ startDate: format(new Date(), 'yyyy-MM-dd'), endDate: format(new Date(), 'yyyy-MM-dd') }) },
  { label: 'Kecha', getValue: () => { const d = subDays(new Date(), 1); return { startDate: format(d, 'yyyy-MM-dd'), endDate: format(d, 'yyyy-MM-dd') }; } },
  { label: 'Bu hafta', getValue: () => ({ startDate: format(startOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd'), endDate: format(endOfWeek(new Date(), { weekStartsOn: 1 }), 'yyyy-MM-dd') }) },
  { label: 'Bu oy', getValue: () => ({ startDate: format(startOfMonth(new Date()), 'yyyy-MM-dd'), endDate: format(endOfMonth(new Date()), 'yyyy-MM-dd') }) },
  { label: 'O\'tgan 7 kun', getValue: () => ({ startDate: format(subDays(new Date(), 6), 'yyyy-MM-dd'), endDate: format(new Date(), 'yyyy-MM-dd') }) },
  { label: 'O\'tgan 30 kun', getValue: () => ({ startDate: format(subDays(new Date(), 29), 'yyyy-MM-dd'), endDate: format(new Date(), 'yyyy-MM-dd') }) },
];

export function DateRangePicker({ value, onChange, className }: DateRangePickerProps) {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  const displayText = value?.label || (value ? `${value.startDate} – ${value.endDate}` : t('common.filter'));

  return (
    <div className={clsx('relative', className)}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 h-10 px-3 bg-dark-200 border border-white/10 rounded-xl text-sm text-gray-300 hover:border-white/20 hover:text-gray-200 transition-colors"
      >
        <Calendar size={15} className="text-gray-400" />
        <span>{displayText}</span>
        <ChevronDown size={14} className="text-gray-400" />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full mt-2 left-0 z-50 bg-dark-200 border border-white/10 rounded-xl shadow-modal p-2 min-w-[200px]">
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                onClick={() => {
                  onChange({ ...preset.getValue(), label: preset.label });
                  setIsOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-sm text-gray-300 hover:text-gray-100 hover:bg-white/10 rounded-lg transition-colors"
              >
                {preset.label}
              </button>
            ))}
            <div className="border-t border-white/10 mt-1 pt-2 px-2 space-y-2">
              <p className="text-xs text-gray-500 font-medium">Maxsus davr</p>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={value?.startDate || ''}
                  onChange={(e) => onChange({ ...value, startDate: e.target.value, endDate: value?.endDate || e.target.value, label: undefined })}
                  className="flex-1 bg-dark-100 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-gray-300 focus:outline-none focus:border-brand-500"
                />
                <input
                  type="date"
                  value={value?.endDate || ''}
                  onChange={(e) => onChange({ ...value, startDate: value?.startDate || e.target.value, endDate: e.target.value, label: undefined })}
                  className="flex-1 bg-dark-100 border border-white/10 rounded-lg px-2 py-1.5 text-xs text-gray-300 focus:outline-none focus:border-brand-500"
                />
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
