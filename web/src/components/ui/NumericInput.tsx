import * as React from 'react';

export interface NumericInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'value' | 'defaultValue' | 'onChange'> {
  label?: string;
  error?: string;
  hint?: string;
  value?: string | number;
  defaultValue?: string | number;
  onChange?: (rawValue: string) => void;
  placeholder?: string;
}

/**
 * A shared numeric input (used for price, mileage, engine capacity, year, …).
 *
 * - Renders a plain text input with `inputMode="numeric"` (no native number spinner).
 *   `onWheel` blurs the field so scrolling the page never increments/decrements it.
 * - Displays the value with Pakistani/Indian thousands grouping
 *   (e.g. 2000000 -> 20,00,000 = 20 Lakh) while the submitted value stays raw digits.
 * - `hint` shows a live helper line such as "e.g. 20,00,000 = 20 Lakh".
 */
export const NumericInput = React.forwardRef<HTMLInputElement, NumericInputProps>(
  ({ className = '', label, error, hint, value: valueProp, defaultValue, onChange, placeholder = '0', id, name, ...props }, ref) => {
    const formatNumber = (v: string) => {
      const digits = v.replace(/\D/g, '');
      if (!digits) return '';
      // Pakistani/Indian grouping: last group of 3, then groups of 2 (lakhs/crores)
      let out = '';
      let i = digits.length;
      if (i > 3) {
        out = digits.slice(i - 3);
        i -= 3;
        while (i > 0) {
          out = digits.slice(Math.max(0, i - 2), i) + ',' + out;
          i -= 2;
        }
      } else {
        out = digits;
      }
      return out;
    };

    const isControlled = valueProp != null;

    const initialRaw = defaultValue != null ? String(defaultValue).replace(/\D/g, '') : '';
    const [display, setDisplay] = React.useState(formatNumber(initialRaw));

    // Keep display in sync when a controlled value prop changes externally.
    React.useEffect(() => {
      if (isControlled) {
        const digits = String(valueProp).replace(/\D/g, '');
        setDisplay(formatNumber(digits));
      }
    }, [isControlled, valueProp]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const digits = e.target.value.replace(/\D/g, '');
      if (!isControlled) {
        setDisplay(formatNumber(digits));
      }
      onChange?.(digits);
    };

    const handleWheel = (e: React.WheelEvent<HTMLInputElement>) => {
      // Scrolling over a numeric field must page-scroll, not change the value.
      e.currentTarget.blur();
    };

    const shownValue = isControlled ? formatNumber(String(valueProp)) : display;
    const currentDigits = shownValue.replace(/\\D/g, '');

    const isPriceField = /price/i.test(name || '') || /price/i.test(label || '');

    const amountInWords = (digits: string): string => {
      if (!digits) return '';
      const n = Number(digits);
      if (!n) return '';
      const fmt = (v: number) => {
        const s = v.toFixed(2).replace(/\\.?0+$/, '');
        return s;
      };
      if (n >= 10000000) return fmt(n / 10000000) + ' Crore';
      if (n >= 100000) return fmt(n / 100000) + ' Lakh';
      if (n >= 1000) return fmt(n / 1000) + ' Thousand';
      return digits;
    };

    const liveHint = isPriceField
      ? (currentDigits ? amountInWords(currentDigits) : (hint || ''))
      : (hint || '');

    return (
      <div className="w-full">
        {label && (
          <label htmlFor={id} className="block text-sm font-medium text-[#0F172A] mb-1.5">
            {label}
          </label>
        )}
        <div className="relative">
          <input
            ref={ref}
            id={id}
            name={name}
            type="text"
            inputMode="numeric"
            placeholder={placeholder}
            value={shownValue}
            onChange={handleChange}
            onWheel={handleWheel}
            className={`block w-full rounded-xl border bg-white px-3.5 py-2.5 text-[#0F172A] placeholder-gray-400 transition-colors focus:outline-none focus:ring-2 focus:ring-[#1E3A8A] focus:border-[#1E3A8A] disabled:bg-gray-100 disabled:pointer-events-none ${
              error ? 'border-[#DC2626]' : 'border-gray-300'
            } ${className}`}
            {...props}
          />
          {error && <p className="text-[#DC2626] text-xs mt-1 font-medium">{error}</p>}
          {liveHint && !error && <p className="text-gray-500 text-xs mt-1">{liveHint}</p>}
        </div>
      </div>
    );
  }
);

NumericInput.displayName = 'NumericInput';
