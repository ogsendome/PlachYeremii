"use client";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import clsx from "clsx";

export function Markdown({ children, className }: { children: string; className?: string }) {
  // Turn [S1] citation markers into small pills
  const text = children.replace(/\[S(\d+)\]/g, "`§$1`");
  return (
    <div className={clsx("prose-chat", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          code({ className: cn, children: c, ...props }) {
            const s = String(c);
            if (/^§\d+$/.test(s))
              return (
                <span className="mx-0.5 inline-flex h-[18px] min-w-[18px] -translate-y-px items-center justify-center rounded-md bg-accent-soft px-1 align-middle font-sans text-[10.5px] font-semibold text-accent-strong">
                  {s.slice(1)}
                </span>
              );
            return (
              <code className={cn} {...props}>
                {c}
              </code>
            );
          },
          a({ children: c, ...props }) {
            return (
              <a {...props} target="_blank" rel="noreferrer">
                {c}
              </a>
            );
          },
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
