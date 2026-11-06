import { Container } from "./container";
import { Eyebrow } from "./section-heading";

/** Bandeau d'en-tête des pages intérieures (porte le `<h1>` de la page). */
export function PageBanner({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <header className="relative overflow-hidden bg-surface pt-32 pb-16 md:pt-36 md:pb-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_60%_at_50%_40%,rgb(79_168_154/0.05)_0%,transparent_100%)]"
      />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px rule-copper" />
      <Container className="relative text-center">
        {eyebrow && (
          <Eyebrow center className="mb-4">
            {eyebrow}
          </Eyebrow>
        )}
        <h1 className="font-display text-4xl text-parchment md:text-5xl">{title}</h1>
        {description && (
          <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-mist">{description}</p>
        )}
      </Container>
    </header>
  );
}
