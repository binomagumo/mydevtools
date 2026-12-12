import type { Metadata } from "next";
import { PrivacyBackLink } from "@/components/privacy-back-link";
import { ToolLayout } from "@/components/tool-layout";
import { siteName } from "@/lib/seo";

const description =
  "Learn how devstoolbox.online handles tool input, privacy, analytics, and operational metadata.";
const analyticsConfigured = /^G-[A-Z0-9]+$/.test(
  process.env.NEXT_PUBLIC_GA_ID ?? "",
);

export const metadata: Metadata = {
  title: "Privacy",
  description,
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: `Privacy | ${siteName}`,
    description,
    url: "/privacy",
    siteName,
    type: "website",
  },
};

export default function PrivacyPage() {
  return (
    <ToolLayout className="max-w-3xl">
      <PrivacyBackLink />
      <div className="mt-6 min-w-0">
        <h1 className="text-2xl font-semibold text-foreground">Privacy</h1>
        <div className="mt-6 space-y-6 text-sm leading-relaxed text-secondary">
          <p>
            devstoolbox.online is a developer utility application designed with a
            privacy-conscious approach.
          </p>

          <section>
            <h2 className="mb-2 text-base font-medium text-foreground">What we collect</h2>
            <p>
              devstoolbox.online does not require an account for normal use and does not
              intentionally collect personal information for normal tool usage.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-medium text-foreground">Tool input</h2>
            <p>
              When a tool uses the devstoolbox.online API, the input is transmitted to
              perform the requested operation. Submitted tool input is not intentionally
              persisted.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-medium text-foreground">Optional analytics</h2>
            {analyticsConfigured ? (
              <>
                <p>
                  If you accept analytics, Google Analytics may receive page views,
                  page paths, referrers, and basic browser and device information.
                  Google may use cookies or similar technologies. Analytics is not
                  loaded before you accept. Tool inputs, tokens, API request bodies,
                  and generated results are not sent to analytics.
                </p>
                <p className="mt-2">
                  Change your choice at any time using the Privacy settings button.
                </p>
              </>
            ) : (
              <p>Google Analytics is not currently configured.</p>
            )}
          </section>

          <section>
            <h2 className="mb-2 text-base font-medium text-foreground">Operational data</h2>
            <p>
              The hosting platform may process request time, status, latency, service
              health, and network information needed to operate and protect the service.
              Application logs are configured not to include request bodies, JWTs,
              secrets, or generated tool output.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-medium text-foreground">Local processing</h2>
            <p>
              Some tools run entirely in the browser. Their input does not need to be
              sent to the API.
            </p>
          </section>

          <section>
            <h2 className="mb-2 text-base font-medium text-foreground">Questions</h2>
            <p>For privacy questions, use the contact method provided by Achango at achango.online.</p>
          </section>
        </div>
      </div>
    </ToolLayout>
  );
}
