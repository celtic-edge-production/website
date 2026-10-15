"use client";

import { useState } from "react";
import { LinkIcon, SocialIcon } from "@/components/brand/icons";

const shareClass =
  "chamfer-5 flex items-center gap-2 border border-copper/16 px-3 py-2 font-display text-[9px] tracking-widest text-mist/55 uppercase transition-colors hover:text-parchment";

/** Partage d'article : liens d'intention X / Bluesky (sans JS) + copie du lien (JS). */
export function ShareLinks({
  url,
  title,
  labels,
}: {
  url: string;
  title: string;
  labels: { shareOn: string; copy: string; copied: string };
}) {
  const [copied, setCopied] = useState(false);
  const text = encodeURIComponent(`${title} ${url}`);

  async function copy() {
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-wrap gap-2">
      <a
        href={`https://x.com/intent/post?text=${text}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${labels.shareOn} X`}
        className={shareClass}
      >
        <SocialIcon platform="x" /> X
      </a>
      <a
        href={`https://bsky.app/intent/compose?text=${text}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${labels.shareOn} Bluesky`}
        className={shareClass}
      >
        <SocialIcon platform="bluesky" /> Bluesky
      </a>
      <button
        type="button"
        onClick={copy}
        className={`${shareClass} [@media(scripting:none)]:hidden`}
      >
        <LinkIcon /> <span aria-live="polite">{copied ? labels.copied : labels.copy}</span>
      </button>
    </div>
  );
}
