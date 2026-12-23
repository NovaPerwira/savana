/* eslint-disable @next/next/no-img-element */
import type { ArticleBlockView } from "@/lib/api";
import { cn } from "@/lib/utils";

const FIGURE_WIDTH = {
  narrow: "mx-auto max-w-[480px]",
  normal: "",
  wide: "md:-mx-16 md:w-[calc(100%+8rem)] md:max-w-none",
} as const;

/** One story block of an article. Rich text arrives already cleaned by the API (simple tags only). */
function Block({ block }: { block: ArticleBlockView }) {
  switch (block.type) {
    case "rich_text":
      return (
        <div
          className="flex flex-col gap-4 [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4 [&_h3]:font-display [&_h3]:text-[25px] [&_h3]:leading-[33px] [&_h4]:font-display [&_h4]:text-xl [&_ol]:list-decimal [&_ol]:pl-6 [&_p+p]:mt-4 [&_ul]:list-disc [&_ul]:pl-6"
          dangerouslySetInnerHTML={{ __html: block.html }}
        />
      );
    case "lead":
      return <p className="font-display text-xl leading-8 text-on-surface">{block.text}</p>;
    case "heading":
      return <h2 className="font-display text-[25px] leading-[33px] text-on-surface">{block.text}</h2>;
    case "quote":
      return (
        <blockquote className="flex flex-col gap-2 border-l-4 border-primary pl-5 italic text-on-surface">
          <p>{block.text}</p>
          {block.source && <cite className="text-sm not-italic text-on-surface-variant">— {block.source}</cite>}
        </blockquote>
      );
    case "list":
      return (
        <ul className="flex list-disc flex-col gap-1 pl-6">
          {block.items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      );
    case "image":
      return block.src ? (
        <figure className={cn("flex flex-col gap-2", FIGURE_WIDTH[block.width])}>
          <img loading="lazy" decoding="async" src={block.src} alt={block.alt} className="w-full rounded-card-md object-cover" />
          {block.caption && <figcaption className="text-sm text-on-surface-variant">{block.caption}</figcaption>}
        </figure>
      ) : null;
    case "dish":
      return (
        <div className="flex flex-col gap-4 rounded-card-md bg-surface-high p-4 md:flex-row md:items-center">
          {block.src && <img loading="lazy" decoding="async" src={block.src} alt={block.alt} className="h-[200px] w-full rounded-card-sm object-cover md:h-[180px] md:w-[240px]" />}
          <div className="flex flex-col gap-2">
            <h3 className="font-display text-xl leading-[26px]">{block.title}</h3>
            {block.description && <p>{block.description}</p>}
            {block.pairing && <p className="text-sm text-on-surface-variant">{block.pairing}</p>}
          </div>
        </div>
      );
    case "recommendations":
      return (
        <dl className="grid gap-3 sm:grid-cols-2">
          {block.items.map((item, i) => (
            <div key={i} className="rounded-card-sm bg-surface-high p-3">
              <dt className="text-sm text-on-surface-variant">{item.label}</dt>
              <dd className="font-medium">{item.value}</dd>
            </div>
          ))}
        </dl>
      );
  }
}

export function ArticleBlocks({ blocks }: { blocks: ArticleBlockView[] }) {
  return (
    <>
      {blocks.map((block, i) => (
        <Block key={i} block={block} />
      ))}
    </>
  );
}
