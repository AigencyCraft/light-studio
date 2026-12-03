import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/light-studio/navbar";
import { Hero } from "@/components/light-studio/hero";
import { About } from "@/components/light-studio/about";
import { WhyChooseUs } from "@/components/light-studio/why-choose-us";
import { Catalogue } from "@/components/light-studio/catalogue";
import { Gallery } from "@/components/light-studio/gallery";
import { Promo } from "@/components/light-studio/promo";
import { Testimonials } from "@/components/light-studio/testimonials";
import { EnquirySection } from "@/components/light-studio/enquiry-section";
import { ShowroomVisit } from "@/components/light-studio/showroom-visit";
import { Faq } from "@/components/light-studio/faq";
import { FinalCta } from "@/components/light-studio/final-cta";
import { Footer } from "@/components/light-studio/footer";
import { WhatsAppButton } from "@/components/light-studio/whatsapp-button";
import { HERO_IMAGE } from "@/lib/light-studio-data";

// Link-preview image. Crawlers need an absolute URL, so when the build knows where the site
// lives (VITE_SITE_URL, set by `npm run deploy:pages`) we use the share frame from the hero
// film in public/og-image.jpg; otherwise fall back to the hosted hero still.
// Bump the ?v= when og-image.jpg changes so WhatsApp/Facebook fetch it again.
const SITE_URL: string | undefined = import.meta.env["VITE_SITE_URL"];
const SHARE_IMAGE = SITE_URL ? `${SITE_URL.replace(/\/?$/, "/")}og-image.jpg?v=1` : HERO_IMAGE;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Light Studio Raipur — Premium Lighting Showroom" },
      {
        name: "description",
        content:
          "Light Studio Raipur — a premium lighting showroom offering chandeliers, pendant lights, ceiling lights, wall lights and decorative lighting. Explore our collections and visit our showroom.",
      },
      {
        property: "og:title",
        content: "Light Studio Raipur — Premium Lighting Showroom",
      },
      {
        property: "og:description",
        content:
          "Discover luxury chandeliers, pendant lights and decorative lighting at Light Studio Raipur. Explore our collections and visit our showroom.",
      },
      { property: "og:type", content: "website" },
      ...(SITE_URL ? [{ property: "og:url", content: SITE_URL }] : []),
      { property: "og:image", content: SHARE_IMAGE },
      ...(SITE_URL
        ? [
            { property: "og:image:width", content: "1200" },
            { property: "og:image:height", content: "630" },
          ]
        : []),
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: SHARE_IMAGE },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main>
        <Hero />
        <Catalogue />
        <About />
        <WhyChooseUs />
        <Gallery />
        <Promo />
        <Testimonials />
        <EnquirySection />
        <ShowroomVisit />
        <Faq />
        <FinalCta />
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
