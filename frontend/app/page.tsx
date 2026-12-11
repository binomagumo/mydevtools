import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ToolLayout } from "@/components/tool-layout";
import { getToolSearchLabel, tools } from "@/lib/tools";
import { homeDescription, homeTitle, siteName, siteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: homeTitle },
  description: homeDescription,
  alternates: { canonical: "/" },
  openGraph: {
    title: homeTitle,
    description: homeDescription,
    url: "/",
    siteName,
    type: "website",
  },
  twitter: { card: "summary", title: homeTitle, description: homeDescription },
};

const tallToolIds = new Set([
  "json-formatter",
  "json-path",
  "data-json-yaml",
  "data-curl-code",
]);

const wideToolIds = new Set([
  "json-validator",
  "text-diff",
  "data-csv-json",
  "security-hash",
]);

export default function HomePage() {
  return (
    <ToolLayout className="flex min-h-0 flex-col gap-4 lg:h-full lg:min-h-[640px] lg:gap-3 lg:overflow-hidden lg:py-4">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebSite",
            name: siteName,
            url: siteUrl,
            description: homeDescription,
          }),
        }}
      />

      <header className="flex shrink-0 flex-col gap-3 border-b border-border pb-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="mb-1 text-xs font-medium text-accent">Developer utilities</p>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Free developer tools for everyday work
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm leading-5 text-secondary">
            Format and validate JSON, compare code, convert data, inspect JWTs, and generate values in your browser.
          </p>
        </div>
        <Link
          href="/tools/json/formatter"
          className="inline-flex h-9 shrink-0 items-center gap-2 self-start rounded-md bg-accent px-3.5 text-sm font-medium text-white transition-colors hover:bg-accent/90 sm:self-auto"
        >
          Open JSON Formatter
          <ArrowUpRight aria-hidden="true" className="size-4" />
        </Link>
      </header>

      <section aria-labelledby="browse-tools" className="flex min-h-0 flex-1 flex-col gap-2">
        <div className="flex shrink-0 items-baseline justify-between gap-3">
          <h2 id="browse-tools" className="text-base font-semibold text-foreground">
            Browse developer tools
          </h2>
          <span className="text-xs text-muted">{tools.length} tools</span>
        </div>

        <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:min-h-0 lg:flex-1 lg:grid-flow-dense lg:grid-cols-8 lg:grid-rows-6 xl:grid-cols-12">
          {tools.map((tool) => {
            const Icon = tool.icon;
            const isTall = tallToolIds.has(tool.id);
            const isWide = wideToolIds.has(tool.id);
            const isUuid = tool.id === "generators-uuid";
            const isCron = tool.id === "generators-cron";

            return (
              <li
                key={tool.id}
                className={[
                  "min-h-0 lg:col-span-2",
                  isTall ? "xl:row-span-2" : "",
                  isUuid ? "xl:col-span-4" : "",
                  isCron ? "xl:col-span-8" : isWide ? "xl:col-span-4" : "",
                ].join(" ")}
              >
                <Link
                  href={tool.href}
                  aria-label={`${getToolSearchLabel(tool)}: ${tool.description}`}
                  className="mosaic-card group flex h-full min-h-0 flex-col justify-between rounded-lg p-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-medium leading-3 text-muted">
                      {tool.category === "JSON"
                        ? "JSON"
                        : tool.category[0] + tool.category.slice(1).toLowerCase()}
                    </span>
                    <Icon aria-hidden="true" className="size-4 shrink-0 text-muted transition-colors group-hover:text-accent" />
                  </div>

                  <div className="mt-1.5 min-w-0">
                    <span className="block truncate text-xs font-medium leading-4 text-foreground transition-colors group-hover:text-accent">
                      {getToolSearchLabel(tool)}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-[11px] leading-[14px] text-secondary">
                      {tool.description}
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </ToolLayout>
  );
}