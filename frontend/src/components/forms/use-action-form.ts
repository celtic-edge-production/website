"use client";

import { useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import type { FormState } from "@/actions/shared";

type Errors<F extends string> = Partial<Record<F, string>>;

/**
 * Formulaire branché sur une Server Action (`useActionState`), avec amélioration progressive :
 * - sans JavaScript : soumission HTML classique, la Server Action valide et renvoie les erreurs ;
 * - avec JavaScript : validation immédiate côté client, puis même Server Action.
 */
export function useActionForm<F extends string>(
  action: (state: FormState<F>, formData: FormData) => Promise<FormState<F>>,
  validate?: (formData: FormData) => Errors<F>,
) {
  const [state, formAction, pending] = useActionState(action, { status: "idle" } as FormState<F>);
  const [clientErrors, setClientErrors] = useState<Errors<F> | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const errors: Errors<F> = clientErrors ?? state.errors ?? {};

  // Après une réponse serveur en erreur : focus sur le premier champ invalide
  useEffect(() => {
    if (state.status === "error") {
      formRef.current?.querySelector<HTMLElement>("[aria-invalid='true']")?.focus();
    }
  }, [state]);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    const found = validate?.(new FormData(event.currentTarget)) ?? {};
    if (Object.values(found).some(Boolean)) {
      event.preventDefault();
      setClientErrors(found);
      const form = event.currentTarget;
      requestAnimationFrame(() =>
        form.querySelector<HTMLElement>("[aria-invalid='true']")?.focus(),
      );
      return;
    }
    setClientErrors(null);
  }

  /** Attributs d'un champ : nom, état invalide et message d'erreur associé, valeur précédente. */
  function field(name: F, id: string) {
    const error = errors[name];
    return {
      id,
      name,
      defaultValue: state.values?.[name] ?? "",
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? `${id}-error` : undefined,
    } as const;
  }

  return { state, formAction, pending, errors, onSubmit, field, formRef };
}
