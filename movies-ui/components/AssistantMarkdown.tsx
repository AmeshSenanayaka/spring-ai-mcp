import type { Components } from "react-markdown";
import { normalizeGluedMarkdown } from "@/lib/normalize-markdown";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const components: Components = {
  p: ({ children }) => (
    <p className="mb-3 text-[14px] leading-relaxed last:mb-0">{children}</p>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold">{children}</strong>
  ),
  em: ({ children }) => <em className="italic">{children}</em>,
  h1: ({ children }) => (
    <h1 className="mb-2 mt-1 text-[15px] font-bold first:mt-0">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="mb-2 mt-4 text-[15px] font-bold first:mt-0">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="mb-3 mt-4 text-[15px] font-bold first:mt-0">{children}</h3>
  ),
  ul: ({ children }) => (
    <ul className="my-2 list-disc space-y-1 pl-5">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="my-2 list-decimal space-y-1 pl-5">{children}</ol>
  ),
  li: ({ children }) => <li className="text-[14px] leading-relaxed">{children}</li>,
  code: ({ className, children, ...props }) => {
    if (className?.includes("language-")) {
      return <code className={className} {...props}>{children}</code>;
    }
    return (
      <code className="rounded bg-zinc-700/60 px-1 py-0.5 font-mono text-[12px] text-orange-300" {...props}>
        {children}
      </code>
    );
  },
  pre: ({ children }) => (
    <pre className="my-3 overflow-x-auto rounded-lg bg-zinc-950 p-3 font-mono text-[12px]">
      {children}
    </pre>
  ),

  /* ── Table: no box borders, only horizontal row dividers ── */
  table: ({ children }) => (
    <div className="my-4 overflow-x-auto">
      <table className="w-full min-w-[18rem] border-collapse text-left">
        {children}
      </table>
    </div>
  ),
  thead: ({ children }) => <thead>{children}</thead>,
  th: ({ children }) => (
    <th className="border-b border-zinc-500/60 pb-2 pr-6 text-[13px] font-semibold text-zinc-300 first:pl-0">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="py-2.5 pr-6 text-[13px] text-zinc-200 first:pl-0">
      {children}
    </td>
  ),
  tr: ({ children, ...props }) => {
    const isThead = (props as { node?: { parent?: { type?: string } } }).node?.parent?.type === "tableHead";
    return (
      <tr className={isThead ? "" : "border-b border-zinc-700/50 last:border-b-0"}>
        {children}
      </tr>
    );
  },
  tbody: ({ children }) => <tbody>{children}</tbody>,
  hr: () => <hr className="my-4 border-zinc-600/50" />,
  a: ({ href, children }) => (
    <a href={href} className="text-orange-400 underline underline-offset-2 hover:text-orange-300" target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ),
  blockquote: ({ children }) => (
    <blockquote className="my-2 border-l-2 border-zinc-500 pl-3 text-zinc-400">
      {children}
    </blockquote>
  ),
};

type Props = {
  content: string;
  className?: string;
};

export function AssistantMarkdown({ content, className }: Props) {
  const md = normalizeGluedMarkdown(content);
  return (
    <div className={`text-zinc-100 ${className ?? ""}`}>
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {md}
      </ReactMarkdown>
    </div>
  );
}
