import * as React from "react";
import { cn } from "@/lib/utils";
import { Loader2 } from "lucide-react";

interface CepData {
  cep: string;
  logradouro: string;
  bairro: string;
  localidade: string;
  uf: string;
  erro?: boolean;
}

interface CepInputProps extends Omit<React.ComponentProps<"input">, "value" | "onChange"> {
  value: string;
  onChange: (value: string) => void;
  onAddressFound?: (data: { address: string; neighborhood: string; city: string; state: string }) => void;
}

function formatCep(digits: string): string {
  if (digits.length <= 5) return digits;
  return `${digits.slice(0, 5)}-${digits.slice(5, 8)}`;
}

const CepInput = React.forwardRef<HTMLInputElement, CepInputProps>(
  ({ className, value, onChange, onAddressFound, ...props }, ref) => {
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState("");
    const lastFetched = React.useRef("");

    const digits = value.replace(/\D/g, "").slice(0, 8);
    const display = formatCep(digits);

    const fetchCep = React.useCallback(
      async (cep: string) => {
        if (cep.length !== 8 || cep === lastFetched.current) return;
        lastFetched.current = cep;
        setLoading(true);
        setError("");
        try {
          const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
          const data: CepData = await res.json();
          if (data.erro) {
            setError("CEP não encontrado");
            return;
          }
          onAddressFound?.({
            address: data.logradouro || "",
            neighborhood: data.bairro || "",
            city: data.localidade || "",
            state: data.uf || "",
          });
        } catch {
          setError("Erro ao buscar CEP");
        } finally {
          setLoading(false);
        }
      },
      [onAddressFound]
    );

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const raw = e.target.value.replace(/\D/g, "").slice(0, 8);
      onChange(raw);
      if (raw.length === 8) {
        fetchCep(raw);
      }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
      const allowed = ["Backspace", "Delete", "Tab", "Escape", "Enter", "ArrowLeft", "ArrowRight", "Home", "End"];
      if (allowed.includes(e.key) || e.ctrlKey || e.metaKey) return;
      if (!/^\d$/.test(e.key)) e.preventDefault();
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
      e.preventDefault();
      const raw = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 8);
      onChange(raw);
      if (raw.length === 8) fetchCep(raw);
    };

    return (
      <div className="space-y-1">
        <div className="relative">
          <input
            ref={ref}
            type="text"
            inputMode="numeric"
            className={cn(
              "flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-base ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
              className
            )}
            value={display}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onPaste={handlePaste}
            placeholder="00000-000"
            maxLength={9}
            {...props}
          />
          {loading && (
            <Loader2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin text-muted-foreground" />
          )}
        </div>
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>
    );
  }
);
CepInput.displayName = "CepInput";

export { CepInput };
