import * as React from "react";
import { cn } from "@/lib/utils";

const PREFIX = "+55";

function formatPhone(raw: string): string {
  // raw = only digits after 55, e.g. "11998765432"
  const digits = raw.replace(/\D/g, "").slice(0, 11);
  if (digits.length === 0) return "";
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 7) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

function extractDigits(value: string): string {
  return value.replace(/\D/g, "");
}

/** Returns the full phone like +5511998765432 from digits "11998765432" */
function toFullPhone(digits: string): string {
  if (!digits) return "";
  return `${PREFIX}${digits}`;
}

/** Extracts the 11 digits after +55 from a stored value like +5511998765432 */
function fromFullPhone(stored: string): string {
  if (!stored) return "";
  const clean = stored.replace(/\D/g, "");
  if (clean.startsWith("55") && clean.length > 2) return clean.slice(2);
  return clean;
}

export function isValidBrazilianPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, "");
  // Must be 13 digits total (55 + 11 digits) and mobile (9th digit = 9)
  if (digits.length !== 13) return false;
  if (!digits.startsWith("55")) return false;
  const mobile = digits.slice(4); // after 55 + DDD
  return mobile.startsWith("9") && mobile.length === 9;
}

interface PhoneInputProps extends Omit<React.ComponentProps<"input">, "value" | "onChange"> {
  value: string; // stored as +5511998765432
  onChange: (value: string) => void; // emits +5511998765432
}

const PhoneInput = React.forwardRef<HTMLInputElement, PhoneInputProps>(
  ({ className, value, onChange, ...props }, ref) => {
    const digits = fromFullPhone(value);
    const display = formatPhone(digits);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      // Strip everything non-digit, limit to 11 digits (DDD + 9-digit mobile)
      const inputValue = e.target.value;
      const raw = inputValue.replace(/\D/g, "").slice(0, 11);
      onChange(raw ? toFullPhone(raw) : "");
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
      e.preventDefault();
      const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
      // If pasted number starts with 55, strip the country code
      const cleaned = pasted.startsWith("55") && pasted.length > 11 ? pasted.slice(2) : pasted;
      const limited = cleaned.slice(0, 11);
      onChange(limited ? toFullPhone(limited) : "");
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      // Allow: backspace, delete, tab, escape, enter, arrows
      const allowed = ["Backspace", "Delete", "Tab", "Escape", "Enter", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"];
      if (allowed.includes(e.key)) return;
      // Allow ctrl/cmd shortcuts
      if (e.ctrlKey || e.metaKey) return;
      // Block non-digits
      if (!/^\d$/.test(e.key)) {
        e.preventDefault();
      }
    };

    return (
      <div className="flex min-w-0 items-center gap-0">
        <span className="inline-flex h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-l-2xl border border-r-0 border-border/70 bg-panel-glass px-3 text-sm font-medium text-foreground/70 select-none backdrop-blur-md">
          {PREFIX}
        </span>
        <input
          ref={ref}
          type="tel"
          inputMode="numeric"
          className={cn(
            "flex h-11 w-full rounded-r-2xl rounded-l-none border border-border/70 bg-panel-glass px-3 py-2 text-base text-foreground ring-offset-background backdrop-blur-md placeholder:text-foreground/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
            className,
          )}
          value={display}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          onPaste={handlePaste}
          placeholder="(00) 00000-0000"
          maxLength={16}
          {...props}
        />
      </div>
    );
  },
);
PhoneInput.displayName = "PhoneInput";

export { PhoneInput };
