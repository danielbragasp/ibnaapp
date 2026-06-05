import { Checkbox } from "@/components/ui/checkbox";
import { LGPD_ACCEPTANCE_TEXT, LGPD_POLICY_URL } from "@/lib/lgpd";
import { cn } from "@/lib/utils";

type LgpdConsentCheckboxProps = {
  checked: boolean;
  error?: string;
  id?: string;
  onCheckedChange: (checked: boolean) => void;
};

export function LgpdConsentCheckbox({
  checked,
  error,
  id = "lgpd-consent",
  onCheckedChange,
}: LgpdConsentCheckboxProps) {
  const errorId = `${id}-error`;

  return (
    <div className="space-y-2 pt-2">
      <div className="flex items-start gap-3">
        <Checkbox
          id={id}
          checked={checked}
          onCheckedChange={(value) => onCheckedChange(value === true)}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={cn("mt-0.5", error && "border-destructive")}
        />
        <label htmlFor={id} className="text-sm leading-6 text-muted-foreground">
          {LGPD_ACCEPTANCE_TEXT.split("Política de Privacidade")[0]}
          <a
            href={LGPD_POLICY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-foreground underline underline-offset-2"
            onClick={(event) => event.stopPropagation()}
          >
            Política de Privacidade
          </a>
          {LGPD_ACCEPTANCE_TEXT.split("Política de Privacidade")[1]}
        </label>
      </div>
      {error ? (
        <p id={errorId} className="pl-7 text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
