"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  buildWhatsAppHref,
  normalizeAssetUrl,
  normalizeMapsUrl,
  normalizeRichHtml,
} from "@/lib/api";
import { resolveHomeHeroContent } from "@/lib/homeVariants";
import { getContentValue } from "@/lib/siteContent";
import LeafletMap from "./LeafletMap";
import styles from "./HomeVariants.module.css";

function renderFeatureGlyph(index) {
  if (index === 0) {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <path
          d="M14 48l14-14m6-6 6-6m-18 6-6-6m26-4-4 4a8 8 0 0 0 0 11l1 1a8 8 0 0 0 11 0l4-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M10 54l8-8m0 0 6 6"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (index === 1) {
    return (
      <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
        <rect
          x="10"
          y="10"
          width="44"
          height="44"
          rx="4"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
        />
        <path
          d="M10 24h44M24 10v44"
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
      <path
        d="M10 18h44v28H10z"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        d="M20 46v8m24-8v8M22 18v-6h20v6"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle
        cx="32"
        cy="32"
        r="7"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
      />
    </svg>
  );
}

function firstImage(item = {}) {
  return item?.featured_image || item?.og_image || "";
}

function isLikelyLogoImage(url = "") {
  return /logo/i.test(String(url || ""));
}

function pickBestAboutImage(candidates = []) {
  const prepared = candidates.filter(Boolean);
  if (prepared.length === 0) return "";

  const nonLogo = prepared.find((item) => !isLikelyLogoImage(item));
  return nonLogo || prepared[0];
}

function sanitizeHtml(html = "") {
  return String(html || "")
    .replace(/<base[^>]*?>/gi, "")
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[\s\S]*?>[\s\S]*?<\/style>/gi, "")
    .replace(/<iframe[\s\S]*?>[\s\S]*?<\/iframe>/gi, "")
    .replace(/<object[\s\S]*?>[\s\S]*?<\/object>/gi, "")
    .replace(/<embed[^>]*?>/gi, "")
    .replace(/<form[\s\S]*?>[\s\S]*?<\/form>/gi, "")
    .replace(/\son[a-z]+\s*=\s*"[^"]*"/gi, "")
    .replace(/\son[a-z]+\s*=\s*'[^']*'/gi, "")
    .replace(/\son[a-z]+\s*=\s*[^\s>]+/gi, "")
    .replace(/\s(href|src)\s*=\s*"\s*javascript:[^"]*"/gi, ' $1="#"')
    .replace(/\s(href|src)\s*=\s*'\s*javascript:[^']*'/gi, " $1='#'");
}

function buildMapEmbedUrl(mapsUrl = "", fallbackAddress = "") {
  // Try to extract @lat,lng from a full Google Maps URL
  const coordMatch = String(mapsUrl || "").match(/@(-?[\d.]+),(-?[\d.]+)/);
  if (coordMatch) {
    return `https://maps.google.com/maps?q=${coordMatch[1]},${coordMatch[2]}&z=17&output=embed`;
  }
  // Fall back to address text search
  const query = String(fallbackAddress || "").trim();
  if (!query) return "";
  return `https://www.google.com/maps?q=${encodeURIComponent(query)}&output=embed`;
}

function buildHeroSlides({
  heroContent,
  carouselItems = [],
  latestPosts = [],
  featuredServices = [],
}) {
  const legacySlides = Array.isArray(carouselItems)
    ? carouselItems
        .filter((item) => item && item.title && item.href)
        .map((item, index) => ({
          key: `legacy-${index}`,
          title: item.title,
          subtitle: item.subtitle || heroContent.hero_description,
          href: item.href,
          image: normalizeAssetUrl(item.image || ""),
          buttonLabel: item.button_label || "Baca selengkapnya",
        }))
    : [];

  if (legacySlides.length > 0) {
    return legacySlides;
  }

  const postSlides = latestPosts.slice(0, 3).map((post) => ({
    key: `post-${post.id}`,
    title: post.title,
    subtitle: post.excerpt,
    href: `/blog/${post.slug}`,
    image: firstImage(post),
    buttonLabel: post.excerpt || "Baca selengkapnya",
  }));

  if (postSlides.length > 0) {
    return postSlides;
  }

  const serviceSlides = featuredServices.slice(0, 3).map((service) => ({
    key: `service-${service.id}`,
    title: service.title,
    subtitle: service.description,
    href: service.slug ? `/services/${service.slug}` : "/services",
    image: firstImage(service),
    buttonLabel: "Lihat detail",
  }));

  if (serviceSlides.length > 0) {
    return serviceSlides;
  }

  return [
    {
      key: "fallback-hero",
      title: heroContent.hero_title,
      subtitle: heroContent.hero_description,
      href: "/services",
      image: "",
      buttonLabel: "Lihat layanan",
    },
  ];
}

function sectionTitle(
  siteSettings,
  badgeKey,
  titleKey,
  fallbackBadge,
  fallbackTitle,
) {
  return {
    badge:
      getContentValue(siteSettings.content_blocks, badgeKey) || fallbackBadge,
    title:
      getContentValue(siteSettings.content_blocks, titleKey) || fallbackTitle,
  };
}

export default function HomeVariants({
  homeVariant,
  siteSettings,
  featuredServices,
  latestPosts,
  highlights,
  team,
  testimonials,
  branches,
}) {
  const heroContent = resolveHomeHeroContent(siteSettings, homeVariant);
  const carouselItems = siteSettings.content_blocks?.home?.carousel_items || [];
  const slides = buildHeroSlides({
    heroContent,
    carouselItems,
    latestPosts,
    featuredServices,
  });
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [activeTestimonialIndex, setActiveTestimonialIndex] = useState(0);
  const safeSlideIndex =
    slides.length > 0
      ? Math.min(activeSlideIndex, Math.max(slides.length - 1, 0))
      : 0;
  const featureItems = (highlights || []).slice(0, 3);
  const reasons = (siteSettings.reasons || []).slice(0, 10);
  const faqItems = Array.isArray(siteSettings.content_blocks?.home?.faq_items)
    ? siteSettings.content_blocks.home.faq_items
    : reasons.map((reason) => ({
        question: reason,
        answer:
          getContentValue(
            siteSettings.content_blocks,
            "home.value_description",
          ) ||
          "Tim kami akan membantu menjelaskan kondisi perangkat, estimasi tindakan, dan cabang yang paling tepat untuk didatangi.",
      }));
  const aboutData = {
    eyebrow:
      getContentValue(siteSettings.content_blocks, "home.about_badge") ||
      "Tentang Kami",
    title:
      getContentValue(siteSettings.content_blocks, "home.about_title") ||
      "Solusi servis smartphone terpercaya",
    subtitle:
      getContentValue(siteSettings.content_blocks, "home.about_title_alt") ||
      "BENGKEL HP untuk kebutuhan service harian",
    description:
      getContentValue(
        siteSettings.content_blocks,
        "home.about_description_1",
      ) ||
      getContentValue(siteSettings.content_blocks, "home.about_description") ||
      heroContent.hero_description,
    description2:
      getContentValue(
        siteSettings.content_blocks,
        "home.about_description_2",
      ) || "",
    description3:
      getContentValue(
        siteSettings.content_blocks,
        "home.about_description_3",
      ) || "",
  };
  const aboutImage = pickBestAboutImage([
    normalizeAssetUrl(
      getContentValue(siteSettings.content_blocks, "about_page.hero_image"),
    ),
    normalizeAssetUrl(
      getContentValue(siteSettings.content_blocks, "home.about_image"),
    ),
    slides[0]?.image || "",
    firstImage(featuredServices[0]),
    normalizeAssetUrl(team[0]?.image || ""),
  ]);
  const aboutHtml =
    getContentValue(siteSettings.content_blocks, "about_page.body_html") || "";
  const sanitizedAboutHtml = useMemo(
    () => sanitizeHtml(normalizeRichHtml(aboutHtml)),
    [aboutHtml],
  );
  const normalizedTeam = useMemo(
    () =>
      (Array.isArray(team) ? team : []).map((member) => ({
        ...member,
        image: normalizeAssetUrl(member?.image || member?.photo || ""),
      })),
    [team],
  );
  const teamTitle = sectionTitle(
    siteSettings,
    "home.team_badge",
    "home.team_title",
    "Tim Kami",
    "Temui Teknisi Kami",
  );
  const branchTitle = sectionTitle(
    siteSettings,
    "home.location_badge",
    "home.location_title",
    "Lokasi Kami",
    "Temui Lokasi Kami",
  );
  const serviceTitle = sectionTitle(
    siteSettings,
    "home.services_badge",
    "home.services_title",
    "Our Services",
    "We Provide Services",
  );
  const blogTitle = sectionTitle(
    siteSettings,
    "home.blog_badge",
    "home.blog_title",
    "Latest Blog",
    "Latest From Our Blog",
  );

  useEffect(() => {
    if (slides.length <= 1) return undefined;

    const timer = window.setInterval(() => {
      setActiveSlideIndex((value) => (value + 1) % slides.length);
    }, 3000);

    return () => window.clearInterval(timer);
  }, [slides.length]);

  useEffect(() => {
    if (testimonials.length <= 1) return undefined;
    const timer = window.setInterval(() => {
      setActiveTestimonialIndex((v) => (v + 1) % testimonials.length);
    }, 4000);
    return () => window.clearInterval(timer);
  }, [testimonials.length]);

  function goToSlide(index) {
    if (!slides.length) return;
    setActiveSlideIndex(index % slides.length);
  }

  function goToPreviousSlide() {
    if (!slides.length) return;
    setActiveSlideIndex((value) => (value - 1 + slides.length) % slides.length);
  }

  function goToNextSlide() {
    if (!slides.length) return;
    setActiveSlideIndex((value) => (value + 1) % slides.length);
  }

  return (
    <div className={styles.page}>
      <div className={styles.wrapper}>
        <section className={styles.legacyCarouselSection}>
          <div className={`${styles.legacyCarousel} legacy-carousel-el`}>
            <div className={styles.legacyCarouselIndicators}>
              {slides.map((slide, index) => (
                <button
                  type="button"
                  key={slide.key}
                  aria-label={`Slide ${index + 1}`}
                  className={`${styles.legacyCarouselIndicator}${index === safeSlideIndex ? ` ${styles.legacyCarouselIndicatorActive}` : ""}`}
                  onClick={() => goToSlide(index)}
                />
              ))}
            </div>

            <div className={styles.legacyCarouselInner}>
              {slides.map((slide, index) => (
                <div
                  key={`${slide.key}-item`}
                  className={`${styles.legacyCarouselItem}${index === safeSlideIndex ? ` ${styles.legacyCarouselItemActive}` : ""}`}
                >
                  {slide.image ? (
                    <Image
                      src={slide.image}
                      alt={slide.title}
                      width={1600}
                      height={900}
                      sizes="100vw"
                      unoptimized
                      className={styles.legacyCarouselImage}
                    />
                  ) : (
                    <div className={styles.legacyCarouselFallback} />
                  )}
                  <div className={styles.legacyCarouselCaption}>
                    <h1>{slide.title}</h1>
                    {slide.subtitle && slide.subtitle !== slide.title ? (
                      <p>{slide.subtitle}</p>
                    ) : (
                      <p />
                    )}
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              className={`${styles.legacyCarouselControl} ${styles.legacyCarouselControlPrev}`}
              aria-label="Previous"
              onClick={goToPreviousSlide}
            >
              <span
                className={styles.legacyCarouselControlIcon}
                aria-hidden="true"
              />
            </button>
            <button
              type="button"
              className={`${styles.legacyCarouselControl} ${styles.legacyCarouselControlNext}`}
              aria-label="Next"
              onClick={goToNextSlide}
            >
              <span
                className={styles.legacyCarouselControlIcon}
                aria-hidden="true"
              />
            </button>
          </div>
        </section>

        {featureItems.length > 0 ? (
          <section className={styles.legacyFeature}>
            <div className={styles.legacyFeatureFluid}>
              <div className={styles.legacyFeatureRow}>
                {featureItems.map((item, index) => (
                  <div key={item.label} className={styles.legacyFeatureCol}>
                    <div className={styles.legacyFeatureItem}>
                      <div className={styles.legacyFeatureIcon}>
                        <span>{renderFeatureGlyph(index)}</span>
                      </div>
                      <div className={styles.legacyFeatureText}>
                        <p className={styles.legacyFeatureTitle}>
                          {item.value}
                        </p>
                        <p>{item.label}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        ) : null}

        <section className={styles.legacyAboutSection}>
          <div className={styles.legacyAboutContainer}>
            <div className={styles.legacyAboutRow}>
              <div className={styles.legacyAboutMediaCol}>
                <div className={styles.legacyAboutImageWrap}>
                  {aboutImage ? (
                    <Image
                      src={aboutImage}
                      alt={aboutData.eyebrow}
                      width={1200}
                      height={900}
                      sizes="(max-width: 768px) 100vw, 50vw"
                      unoptimized
                      className={styles.legacyAboutImage}
                    />
                  ) : null}
                </div>
              </div>
              <div className={styles.legacyAboutContentCol}>
                <div className={styles.legacyAboutHeader}>
                  <p>{aboutData.eyebrow}</p>
                  <h2>{aboutData.title}</h2>
                </div>
                <div className={styles.legacyAboutText}>
                  {aboutHtml ? (
                    <div
                      className={styles.legacyAboutHtml}
                      dangerouslySetInnerHTML={{ __html: sanitizedAboutHtml }}
                    />
                  ) : (
                    <>
                      <p>{aboutData.description}</p>
                      {aboutData.description2 ? (
                        <p>{aboutData.description2}</p>
                      ) : null}
                      {aboutData.description3 ? (
                        <p>{aboutData.description3}</p>
                      ) : null}
                    </>
                  )}
                  <Link href="/about" className={styles.legacyAboutButton}>
                    Baca lagi
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className={styles.legacyTeamSection}>
          <div className={styles.legacyContainer}>
            <div className={styles.legacySectionHeaderCenter}>
              <p>{teamTitle.badge}</p>
              <h2>{teamTitle.title}</h2>
            </div>
            <div className={styles.legacyRow}>
              {normalizedTeam.slice(0, 4).map((member) => (
                <div key={member.name} className={styles.legacyTeamCol}>
                  <article className={styles.legacyTeamItem}>
                    <div className={styles.legacyTeamImageWrap}>
                      {member.image ? (
                        <Image
                          src={member.image}
                          alt={member.name}
                          width={640}
                          height={640}
                          sizes="(max-width: 768px) 100vw, 25vw"
                          unoptimized
                          className={styles.legacyTeamImage}
                        />
                      ) : (
                        <div className={styles.legacyTeamImageFallback}>
                          {member.icon || "👨‍🔧"}
                        </div>
                      )}
                    </div>
                    <div className={styles.legacyTeamText}>
                      <h2>{member.name}</h2>
                      <p>{member.role}</p>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.legacyMapSection} id="branches-preview">
          <div className={styles.legacyMapContainer}>
            <div className={styles.legacySectionHeaderCenter}>
              <p>{branchTitle.badge}</p>
              <h2>{branchTitle.title}</h2>
            </div>
            <div className={styles.legacyRow}>
              {branches.map((branch) => (
                <div key={branch.name} className={styles.legacyMapCol}>
                  <article className={styles.legacyMapCard}>
                    <div className={styles.legacyMapArea}>
                      {branch.latitude && branch.longitude ? (
                        <LeafletMap
                          lat={branch.latitude}
                          lng={branch.longitude}
                          popupText={branch.name}
                          mapsUrl={normalizeMapsUrl(branch.maps, branch.address)}
                          height={300}
                        />
                      ) : (
                        <iframe
                          title={`Map ${branch.name}`}
                          src={buildMapEmbedUrl(
                            normalizeMapsUrl(branch.maps, branch.address),
                            branch.address,
                          )}
                          className={styles.legacyMapIframe}
                          loading="lazy"
                          referrerPolicy="no-referrer-when-downgrade"
                        />
                      )}
                      <div className={styles.legacyMapLabel}>{branch.name}</div>
                    </div>
                    <div className={styles.legacyMapBody}>
                      <p>{branch.address}</p>
                    </div>
                    <div className={styles.legacyMapFooter}>
                      <a
                        href={normalizeMapsUrl(branch.maps, branch.address)}
                        target="_blank"
                        rel="noreferrer"
                        className={styles.legacyMapButton}
                      >
                        Show Full Map
                      </a>
                      <a
                        href={buildWhatsAppHref(branch.phone)}
                        target="_blank"
                        rel="noreferrer"
                        className={styles.legacyMapButton}
                      >
                        WhatsApp {branch.phone}
                      </a>
                    </div>
                  </article>
                </div>
              ))}
            </div>
            <div className={styles.sectionFooterAction}>
              <Link
                href="/contact#branches"
                className={styles.darkOutlineButton}
              >
                {getContentValue(
                  siteSettings.content_blocks,
                  "home.branch_preview_button_label",
                ) || "Lihat semua cabang"}
              </Link>
            </div>
          </div>
        </section>

        <section className={styles.legacyServiceSection} id="services">
          <div className={styles.legacyContainer}>
            <div className={styles.legacySectionHeaderCenter}>
              <p>{serviceTitle.badge}</p>
              <h2>{serviceTitle.title}</h2>
            </div>
            <div className={styles.legacyRow}>
              {featuredServices.map((service) => (
                <div key={service.id} className={styles.legacyServiceCol}>
                  <article className={styles.legacyServiceItem}>
                    <div className={styles.legacyServiceImg}>
                      {firstImage(service) ? (
                        <Image
                          src={firstImage(service)}
                          alt={service.title}
                          width={1200}
                          height={900}
                          sizes="(max-width: 768px) 100vw, 33vw"
                          unoptimized
                          className={styles.legacyServiceImage}
                        />
                      ) : (
                        <div className={styles.legacyServiceImageFallback}>
                          {service.icon || "🔧"}
                        </div>
                      )}
                      <div className={styles.legacyServiceOverlay}>
                        <p>{service.description}</p>
                      </div>
                    </div>
                    <div className={styles.legacyServiceText}>
                      <h3>{service.title}</h3>
                      <Link
                        href={
                          service.slug
                            ? `/services/${service.slug}`
                            : "/services"
                        }
                        className={styles.legacyPlusButton}
                      >
                        +
                      </Link>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className={styles.sectionFaq}>
          <div className={styles.sectionFaqContainer}>
            <div className={styles.sectionHeaderCenter}>
              <p>Frequently Asked Question</p>
              <h2>You May Ask</h2>
            </div>
            <div className={styles.faqRow}>
              <div className={styles.faqCol}>
                {faqItems.slice(0, 5).map((item, index) => (
                  <details
                    key={`faq-left-${index}`}
                    className={styles.faqItem}
                  >
                    <summary><span>{item.question}</span></summary>
                    <div className={styles.faqContent}>
                      <p>{item.answer}</p>
                    </div>
                  </details>
                ))}
              </div>
              <div className={styles.faqCol}>
                {faqItems.slice(5, 10).map((item, index) => (
                  <details
                    key={`faq-right-${index}`}
                    className={styles.faqItem}
                  >
                    <summary><span>{item.question}</span></summary>
                    <div className={styles.faqContent}>
                      <p>{item.answer}</p>
                    </div>
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>

        {testimonials.length > 0 ? (
          <section className={styles.testimonialSection}>
            <div className={styles.sectionHeaderCenterLight}>
              <p>
                {getContentValue(
                  siteSettings.content_blocks,
                  "home.testimonials_badge",
                ) || "Testimonial"}
              </p>
              <h2>
                {getContentValue(
                  siteSettings.content_blocks,
                  "home.testimonials_title",
                ) || "Apa Kata Pelanggan"}
              </h2>
            </div>
            <div className={styles.testimonialSliderNav}>
              {testimonials.map((item, index) => {
                const total = testimonials.length;
                const isActive = index === activeTestimonialIndex;
                const isAdjacent =
                  index === (activeTestimonialIndex - 1 + total) % total ||
                  index === (activeTestimonialIndex + 1) % total;
                const navClass = isActive
                  ? `${styles.testimonialNavItem} ${styles.testimonialNavItemActive}`
                  : isAdjacent
                    ? `${styles.testimonialNavItem} ${styles.testimonialNavItemAdjacent}`
                    : styles.testimonialNavItem;
                return (
                  <button
                    type="button"
                    key={`nav-${item.name}`}
                    onClick={() => setActiveTestimonialIndex(index)}
                    className={navClass}
                    aria-label={item.name}
                  >
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={item.name}
                        width={160}
                        height={160}
                        sizes="80px"
                        unoptimized
                      />
                    ) : (
                      <span>👤</span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className={styles.testimonialSlider}>
              {testimonials.map((item, index) => (
                <div
                  key={`slide-${item.name}`}
                  className={`${styles.testimonialSlide}${index === activeTestimonialIndex ? ` ${styles.testimonialSlideActive}` : ""}`}
                >
                  <h3 className={styles.testimonialSlideName}>{item.name}</h3>
                  <p className={styles.testimonialSlideText}>{item.text}</p>
                </div>
              ))}
            </div>
          </section>
        ) : null}

        <section className={styles.legacyBlogSection}>
          <div className={styles.legacyContainer}>
            <div className={styles.legacySectionHeaderCenter}>
              <p>{blogTitle.badge}</p>
              <h2>{blogTitle.title}</h2>
            </div>
            <div className={styles.legacyRow}>
              {latestPosts.map((post) => (
                <div key={post.id} className={styles.legacyBlogCol}>
                  <article className={styles.legacyBlogItem}>
                    <div className={styles.legacyBlogImg}>
                      {firstImage(post) ? (
                        <Image
                          src={firstImage(post)}
                          alt={post.title}
                          width={1200}
                          height={900}
                          sizes="(max-width: 768px) 100vw, 33vw"
                          unoptimized
                          className={styles.legacyBlogImage}
                        />
                      ) : (
                        <div className={styles.legacyBlogImageFallback}>
                          BENGKEL HP
                        </div>
                      )}
                    </div>
                    <div className={styles.legacyBlogTitle}>
                      <h2>{post.title}</h2>
                      <Link
                        href={`/blog/${post.slug}`}
                        className={styles.legacyPlusButton}
                      >
                        +
                      </Link>
                    </div>
                    <div className={styles.legacyBlogMeta}>
                      <p>by : Tim BENGKEL HP</p>
                      <p>{post.publish_date}</p>
                    </div>
                    <div className={styles.legacyBlogText}>
                      <p>{post.excerpt}</p>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
