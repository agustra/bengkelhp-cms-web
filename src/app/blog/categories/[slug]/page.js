import BlogTaxonomyArchive from "@/components/BlogTaxonomyArchive";
import { getCategoryBySlug, getSiteSettings, getTags } from "@/lib/api";
import { getContentValue } from "@/lib/siteContent";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const [archive, siteSettings] = await Promise.all([
    getCategoryBySlug(resolvedParams.slug),
    getSiteSettings(),
  ]);
  const siteName =
    getContentValue(siteSettings.content_blocks, "metadata.site_name") ||
    siteSettings.site_name;
  const categoryName = archive?.category?.name || resolvedParams.slug;

  return {
    title: `${getContentValue(siteSettings.content_blocks, "metadata.blog_category_title_prefix")} ${categoryName} | ${siteName}`,
    description: `${getContentValue(siteSettings.content_blocks, "metadata.blog_category_description_prefix")} ${categoryName}.`,
  };
}

export default async function BlogCategoryPage({ params }) {
  const resolvedParams = await params;
  const [archive, siteSettings, tags] = await Promise.all([
    getCategoryBySlug(resolvedParams.slug),
    getSiteSettings(),
    getTags(),
  ]);

  return (
    <BlogTaxonomyArchive
      archive={archive}
      siteSettings={siteSettings}
      type="category"
      siblingTags={tags}
    />
  );
}
