import HomeVariants from "@/components/HomeVariants";
import { getPosts, getServices, getSiteSettings } from "@/lib/api";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [normalizedServices, posts, siteSettings] = await Promise.all([
    getServices(),
    getPosts(),
    getSiteSettings(),
  ]);

  const featuredServices = normalizedServices.slice(0, 6);
  const latestPosts = posts.slice(0, 3);
  const highlightBlocks = siteSettings.content_blocks?.home?.stats;
  const teamBlocks = siteSettings.content_blocks?.home?.team_members;

  const highlights = Array.isArray(highlightBlocks) ? highlightBlocks : [];

  const team = Array.isArray(teamBlocks) ? teamBlocks : [];

  const testimonials = siteSettings.testimonials || [];
  const configuredBranchPreviewLimit = Number.parseInt(
    siteSettings.content_blocks?.home?.branch_preview_limit,
    10,
  );
  const branchPreviewLimit =
    Number.isFinite(configuredBranchPreviewLimit) &&
    configuredBranchPreviewLimit > 0
      ? configuredBranchPreviewLimit
      : 4;
  const branches = (siteSettings.branches || []).slice(0, branchPreviewLimit);

  return (
    <HomeVariants
      homeVariant={siteSettings.home_variant}
      siteSettings={siteSettings}
      featuredServices={featuredServices}
      latestPosts={latestPosts}
      highlights={highlights}
      team={team}
      testimonials={testimonials}
      branches={branches}
    />
  );
}
