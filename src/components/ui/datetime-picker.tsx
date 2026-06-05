import * as React from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarIcon, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface DateTimePickerProps {
  /** Valor no formato "YYYY-MM-DDTHH:mm" (datetime-local). */
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  minValue?: string;
  className?: string;
  id?: string;
  clearable?: boolean;
}

function parseLocalValue(value: string): Date | null {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

function toLocalString(date: Date): string {
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60000);
  return local.toISOString().slice(0, 16);
}

const HOURS = Array.from({ length: 24 }, (_, index) => index.toString().padStart(2, "0"));
const MINUTES = ["00", "05", "10", "15", "20", "25", "30", "35", "40", "45", "50", "55"];

export function DateTimePicker({
  value,
  onChange,
  placeholder = "Selecionar data e hora",
  disabled,
  minValue,
  className,
  id,
  clearable = true,
}: DateTimePickerProps) {
  const [open, setOpen] = React.useState(false);
  const date = React.useMemo(() => parseLocalValue(value), [value]);
  const minDate = React.useMemo(() => parseLocalValue(minValue ?? ""), [minValue]);

  const hour = date ? date.getHours().toString().padStart(2, "0") : "09";
  const minute = date ? date.getMinutes().toString().padStart(2, "0") : "00";

  const updateDateTime = (nextDate: Date | null, nextHour: string, nextMinute: string) => {
    const base = nextDate ?? date ?? new Date();
    const updated = new Date(base);
    updated.setHours(Number(nextHour));
    updated.setMinutes(Number(nextMinute));
    updated.setSeconds(0);
    updated.setMilliseconds(0);
    onChange(toLocalString(updated));
  };

  const minuteOptions = React.useMemo(() => {
    const set = new Set(MINUTES);
    if (date) set.add(minute);
    return Array.from(set).sort();
  }, [date, minute]);

  return (
    <div className={cn("flex w-full items-center gap-2", className)}>
      <Popover open={open} onOpenChange={(next) => !disabled && setOpen(next)}>
        <PopoverTrigger asChild>
          <Button
            id={id}
            type="button"
            variant="outline"
            disabled={disabled}
            className={cn(
              "h-10 flex-1 justify-start gap-2 rounded-2xl px-3 font-normal",
              !date && "text-muted-foreground",
            )}
          >
            <CalendarIcon className="h-4 w-4 shrink-0 opacity-70" />
            <span className="truncate">
              {date ? format(date, "dd/MM/yyyy 'às' HH:mm", { locale: ptBR }) : placeholder}
            </span>
          </Button>
        </PopoverTrigger>
        <PopoverContent align="start" className="w-auto p-0">
          <Calendar
            mode="single"
            locale={ptBR}
            selected={date ?? undefined}
            defaultMonth={date ?? undefined}
            disabled={minDate ? { before: new Date(minDate.getFullYear(), minDate.getMonth(), minDate.getDate()) } : undefined}
            onSelect={(selected) => {
              if (!selected) return;
              updateDateTime(selected, hour, minute);
            }}
            initialFocus
            className="p-3 pointer-events-auto"
          />
          <div className="flex items-center gap-2 border-t border-border/70 p-3">
            <span className="text-sm text-muted-foreground">Hora</span>
            <Select value={hour} onValueChange={(next) => updateDateTime(date, next, minute)}>
              <SelectTrigger className="h-9 w-[80px] rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                {HOURS.map((item) => (
                  <SelectItem key={item} value={item}>{item}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span className="text-muted-foreground">:</span>
            <Select value={minute} onValueChange={(next) => updateDateTime(date, hour, next)}>
              <SelectTrigger className="h-9 w-[80px] rounded-xl">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-64">
                {minuteOptions.map((item) => (
                  <SelectItem key={item} value={item}>{item}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              type="button"
              size="sm"
              className="ml-auto rounded-xl"
              onClick={() => setOpen(false)}
            >
              OK
            </Button>
          </div>
        </PopoverContent>
      </Popover>
      {clearable && date && !disabled && (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-9 w-9 rounded-xl text-muted-foreground hover:text-destructive"
          onClick={() => onChange("")}
          aria-label="Limpar data"
        >
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}
