import BlogTaxonomyArchive from "@/components/BlogTaxonomyArchive";
import { getCategories, getSiteSettings, getTagBySlug } from "@/lib/api";
import { getContentValue } from "@/lib/siteContent";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const [archive, siteSettings] = await Promise.all([
    getTagBySlug(resolvedParams.slug),
    getSiteSettings(),
  ]);
  const siteName =
    getContentValue(siteSettings.content_blocks, "metadata.site_name") ||
    siteSettings.site_name;
  const tagName = archive?.tag?.name || resolvedParams.slug;

  return {
    title: `${getContentValue(siteSettings.content_blocks, "metadata.blog_tag_title_prefix")} ${tagName} | ${siteName}`,
    description: `${getContentValue(siteSettings.content_blocks, "metadata.blog_tag_description_prefix")} ${tagName}.`,
  };
}

export default async function BlogTagPage({ params }) {
  const resolvedParams = await params;
  const [archive, siteSettings, categories] = await Promise.all([
    getTagBySlug(resolvedParams.slug),
    getSiteSettings(),
    getCategories(),
  ]);

  return (
    <BlogTaxonomyArchive
      archive={archive}
      siteSettings={siteSettings}
      type="tag"
      siblingCategories={categories}
    />
  );
}
