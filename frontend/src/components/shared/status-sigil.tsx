import type { StatusKind } from "./status-page-view";

/** Sceau illustré des pages d'état (cadenas, sentier, engrenage, enclume). */
export function StatusSigil({ kind, code }: { kind: StatusKind; code: string }) {
  return (
    <div
      aria-hidden="true"
      className="relative mx-auto flex aspect-square w-full max-w-sm items-center justify-center overflow-hidden border-2 border-copper/30 bg-[radial-gradient(circle_at_50%_42%,rgb(79_168_154/0.1),rgb(20_28_29/0.92)_48%,rgb(13_19_20/0.98)_75%)] chamfer-18"
    >
      <div className="absolute inset-8 rotate-45 border-2 border-copper/10 chamfer-12" />
      <svg viewBox="0 0 320 320" className="relative h-[78%] w-[78%]" fill="none">
        <circle cx="160" cy="160" r="126" className="stroke-copper" strokeOpacity="0.28" />
        <circle
          cx="160"
          cy="160"
          r="104"
          className="stroke-teal"
          strokeOpacity="0.18"
          strokeDasharray="2 8"
        />
        <path
          d="M160 20v20M160 280v20M20 160h20M280 160h20"
          className="stroke-copper"
          strokeOpacity="0.4"
        />
        <path
          d="M75 75l14 14M231 231l14 14M245 75l-14 14M89 231l-14 14"
          className="stroke-teal"
          strokeOpacity="0.34"
        />

        {kind === "forbidden" && (
          <>
            <path
              d="M112 146v-24c0-28 20-48 48-48s48 20 48 48v24"
              className="stroke-teal"
              strokeWidth="3"
            />
            <path
              d="M99 146h122v94H99z"
              className="stroke-parchment"
              strokeOpacity="0.78"
              strokeWidth="3"
            />
            <circle cx="160" cy="186" r="11" className="stroke-copper" strokeWidth="3" />
            <path d="M160 197v18" className="stroke-copper" strokeWidth="3" />
          </>
        )}
        {kind === "not-found" && (
          <>
            <path
              d="M91 218c24-8 29-34 35-54 7-24 20-38 44-43 22-5 38-19 48-42"
              className="stroke-parchment"
              strokeOpacity="0.72"
              strokeWidth="3"
              strokeDasharray="8 9"
            />
            <path d="M146 145l15-15 14 14 17-25" className="stroke-copper" strokeWidth="3" />
            <path
              d="M83 218l9-15 9 15-9 15zM209 79l10-17 10 17-10 17z"
              className="stroke-teal"
              strokeWidth="3"
            />
          </>
        )}
        {kind === "server-error" && (
          <>
            <circle
              cx="160"
              cy="160"
              r="66"
              className="stroke-parchment"
              strokeOpacity="0.72"
              strokeWidth="3"
            />
            <circle cx="160" cy="160" r="24" className="stroke-teal" strokeWidth="3" />
            <path
              d="M160 78v18M160 224v18M78 160h18M224 160h18M102 102l13 13M205 205l13 13M218 102l-13 13M115 205l-13 13"
              className="stroke-parchment"
              strokeOpacity="0.72"
              strokeWidth="6"
            />
            <path d="M177 96l-22 45 21 15-37 68" className="stroke-copper" strokeWidth="4" />
          </>
        )}
        {kind === "maintenance" && (
          <>
            <path
              d="M101 189h118l-17 30h-84zM126 178h68l20 11H106z"
              className="stroke-parchment"
              strokeOpacity="0.75"
              strokeWidth="3"
            />
            <path d="M143 82h34l-6 70h-22z" className="stroke-teal" strokeWidth="3" />
            <path d="M133 152h54" className="stroke-copper" strokeWidth="4" />
            <path
              d="M123 102l-14-13M197 102l14-13M160 67V48"
              className="stroke-copper"
              strokeWidth="3"
            />
          </>
        )}
      </svg>
      <span className="absolute bottom-7 font-display text-xs tracking-[0.42em] text-mist/35">
        CE · {code}
      </span>
    </div>
  );
}
