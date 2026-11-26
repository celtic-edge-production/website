import { Blade } from "@/components/brand/blade";

/** Message de confirmation après envoi d'un formulaire. */
export function FormSuccess({
  title,
  children,
  action,
}: {
  title: string;
  children: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div
      role="status"
      className="border-2 border-teal/28 bg-teal/4 px-8 py-12 text-center chamfer-12"
    >
      <div className="mb-5 flex justify-center">
        <Blade size={32} />
      </div>
      <h2 className="mb-3 font-display text-2xl text-parchment">{title}</h2>
      <div className="mx-auto max-w-sm text-base leading-relaxed text-mist">{children}</div>
      {action && <div className="mt-7">{action}</div>}
    </div>
  );
}
