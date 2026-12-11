import Image from "next/image";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getStrapiMediaUrl } from "@/lib/strapi";
import { cn } from "@/lib/utils";

/**
 * Rendu du Markdown saisi dans Strapi (articles, présentation des jeux) aux couleurs de la charte.
 * Le HTML brut éventuellement présent dans le Markdown est ignoré (pas d'injection possible).
 */
export function MarkdownContent({
  children,
  size = "default",
  className,
}: {
  children: string;
  /** `article` : chapô (premier paragraphe) mis en avant */
  size?: "default" | "article";
  className?: string;
}) {
  const article = size === "article";

  return (
    <div
      className={cn(
        "text-base leading-relaxed text-mist",
        // Chapô : premier paragraphe de l'article mis en avant
        article && "[&>p:first-child]:mb-6 [&>p:first-child]:text-base",
        className,
      )}
    >
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => <p className="mb-4">{children}</p>,
          h1: ({ children }) => (
            <h2 className="mt-10 mb-4 font-display text-2xl text-parchment">{children}</h2>
          ),
          h2: ({ children }) => (
            <h2 className="mt-10 mb-4 font-display text-xl text-parchment">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-8 mb-3 font-display text-lg text-parchment">{children}</h3>
          ),
          h4: ({ children }) => (
            <h4 className="mt-6 mb-2 font-display text-base text-parchment">{children}</h4>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-parchment/90">{children}</strong>
          ),
          a: ({ href, children }) => {
            const external = href?.startsWith("http");
            return (
              <a
                href={href}
                className="text-teal underline underline-offset-2 transition-colors hover:text-teal-light"
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {children}
              </a>
            );
          },
          ul: ({ children }) => (
            <ul className="mb-4 space-y-1.5 [&>li]:relative [&>li]:pl-7 [&>li]:before:absolute [&>li]:before:top-[0.3em] [&>li]:before:left-0 [&>li]:before:size-4 [&>li]:before:bg-copper [&>li]:before:content-[''] [&>li]:before:[mask:url(/shield-knot.svg)_center/contain_no-repeat]">
              {children}
            </ul>
          ),
          ol: ({ children }) => (
            <ol className="mb-4 ml-5 list-decimal space-y-1.5 marker:text-teal">{children}</ol>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-8 border-l-2 border-teal pl-5 text-parchment/70 italic [&>p]:mb-0">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-10 h-px border-0 rule-copper" />,
          code: ({ children }) => (
            <code className="rounded-none bg-surface px-1.5 py-0.5 font-mono text-[0.85em] text-parchment/85">
              {children}
            </code>
          ),
          pre: ({ children }) => (
            <pre className="my-6 overflow-x-auto border-2 border-copper/14 bg-surface p-4 chamfer-8 [&_code]:bg-transparent [&_code]:p-0">
              {children}
            </pre>
          ),
          table: ({ children }) => (
            <div className="my-6 overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">{children}</table>
            </div>
          ),
          th: ({ children }) => (
            <th className="border-b border-copper/30 px-3 py-2 font-display text-xs tracking-[0.18em] text-parchment uppercase">
              {children}
            </th>
          ),
          td: ({ children }) => <td className="border-b border-copper/10 px-3 py-2">{children}</td>,
          img: ({ src, alt }) => {
            const url = typeof src === "string" ? getStrapiMediaUrl(src) : null;
            if (!url) return null;
            return (
              <span className="my-8 block overflow-hidden chamfer-10">
                <Image
                  src={url}
                  alt={alt ?? ""}
                  width={1600}
                  height={900}
                  sizes="(min-width: 768px) 720px, 100vw"
                  className="h-auto w-full brightness-90"
                />
              </span>
            );
          },
        }}
      >
        {children}
      </Markdown>
    </div>
  );
}
