import * as React from "react";
import { CheckIcon } from "@/components/brand/icons";
import { cn } from "@/lib/utils";

/**
 * Champs de formulaire de la charte. Ils restent des éléments HTML natifs
 * (accessibles, compatibles avec les Server Actions et la validation navigateur).
 */
const fieldClass =
  "chamfer-6 w-full border border-input bg-ink px-4 py-3 font-sans text-sm text-parchment outline-none transition-colors placeholder:text-mist/30 focus:border-teal/50 aria-invalid:border-copper/70 disabled:opacity-50";

export function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input data-slot="input" className={cn(fieldClass, className)} {...props} />;
}

export function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(fieldClass, "resize-none", className)}
      {...props}
    />
  );
}

export function NativeSelect({ className, ...props }: React.ComponentProps<"select">) {
  return <select data-slot="select" className={cn(fieldClass, "bg-ink", className)} {...props} />;
}

/** Libellé + champ + message d'erreur, reliés pour les lecteurs d'écran. */
export function FormField({
  label,
  htmlFor,
  required,
  error,
  hint,
  children,
}: {
  label: React.ReactNode;
  htmlFor: string;
  required?: boolean;
  error?: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label
        htmlFor={htmlFor}
        className="mb-2 block font-display text-[10px] tracking-[0.2em] text-mist uppercase"
      >
        {label}
        {required && (
          <span className="ml-1 text-copper" aria-hidden="true">
            *
          </span>
        )}
      </label>
      {children}
      {hint && <p className="mt-1 text-[10px] text-mist/35">{hint}</p>}
      {error && (
        <p id={`${htmlFor}-error`} className="mt-1.5 text-xs text-copper" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

/** Case à cocher biseautée (input natif masqué + rendu personnalisé). */
export function Checkbox({
  id,
  label,
  error,
  className,
  ...props
}: Omit<React.ComponentProps<"input">, "type"> & {
  id: string;
  label: React.ReactNode;
  error?: string;
}) {
  return (
    <div className={className}>
      <label htmlFor={id} className="group flex cursor-pointer items-start gap-3">
        <input
          id={id}
          type="checkbox"
          className="peer sr-only"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          {...props}
        />
        <span
          aria-hidden="true"
          className="mt-0.5 flex size-4 shrink-0 items-center justify-center border border-copper/40 text-ink-deep transition-colors chamfer-3 peer-checked:bg-teal peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-aria-invalid:border-copper/70 [&>svg]:opacity-0 peer-checked:[&>svg]:opacity-100"
        >
          <CheckIcon />
        </span>
        <span className="text-xs leading-relaxed text-mist/60 transition-colors group-hover:text-mist">
          {label}
        </span>
      </label>
      {error && (
        <p id={`${id}-error`} className="mt-1.5 ml-7 text-[10px] text-copper" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
