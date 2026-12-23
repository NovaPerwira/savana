"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { Pagination } from "@/components/ui/Pagination";
import type { BlogPost } from "@/lib/api";

const PAGE_SIZE = 6;

/** The article cards of the blog page, six to a page; the page switcher only shows when there is more than one page. */
export function BlogGrid({ posts }: { posts: BlogPost[] }) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(posts.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const visible = posts.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  return (
    <>
      <ul className="grid w-full grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((post) => (
          <li key={post.slug}>
            <article className="group flex h-full min-h-[250px] flex-col items-end gap-4 rounded-card-sm bg-surface-high p-4 transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-lg motion-reduce:transition-none">
              <div className="relative h-[260px] w-full shrink-0 overflow-hidden rounded-card-sm md:h-[339px]">
                <Image
                  src={post.image}
                  alt=""
                  fill
                  sizes="(min-width: 1280px) 352px, (min-width: 768px) 45vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none"
                />
              </div>
              <div className="flex w-full items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <Icon src="/figma/v2/calendar-16.svg" width={13.5} height={14.62} box={16} />
                  <p className="font-inter text-[13px] leading-5 whitespace-nowrap text-on-surface-variant">{post.date}</p>
                </div>
                {post.category && <p className="font-sans text-xs font-medium uppercase tracking-wide text-primary">{post.category}</p>}
              </div>
              <div className="flex w-full flex-col items-start gap-2">
                <h3 className="flex min-h-14 w-full items-center font-display text-xl leading-[26px] text-on-surface">
                  <Link href={`/blog/${post.slug}`} className="hover:underline underline-offset-4">
                    {post.title}
                  </Link>
                </h3>
                <p className="line-clamp-2 w-full font-sans text-sm leading-5 text-on-surface-variant">{post.excerpt}</p>
              </div>
            </article>
          </li>
        ))}
      </ul>
      <Pagination page={current} pageCount={pageCount} onChange={setPage} />
    </>
  );
}
