import { FestiveIntro } from "@/components/festive/FestiveIntro";
import { CompareBar } from "@/components/overlays/CompareBar";
import { CompareDialog } from "@/components/overlays/CompareDialog";
import { Approach } from "@/components/sections/Approach";
import { BeyondKerala } from "@/components/sections/BeyondKerala";
import { Destinations } from "@/components/sections/Destinations";
import { Faq } from "@/components/sections/Faq";
import { Hero } from "@/components/sections/Hero";
import { IntroStrip } from "@/components/sections/IntroStrip";
import { Journeys } from "@/components/sections/Journeys";
import { PlanSection } from "@/components/sections/PlanSection";
import { Testimonials } from "@/components/sections/Testimonials";
import { JsonLd } from "@/components/ui/JsonLd";
import { faq } from "@/data/faq";
import { getContent } from "@/lib/content";
import { faqSchema, journeyListSchema, siteUrl } from "@/lib/seo";

export default function HomePage() {
  return (
    <>
      {/* Search data: every journey's page, and the questions answered below. */}
      <FestiveIntro />
      <JsonLd data={journeyListSchema(siteUrl, getContent().tours)} />
      <JsonLd data={faqSchema(faq)} />
      <Hero />
      <IntroStrip />
      <Destinations />
      <Journeys />
      <Approach />
      <Testimonials />
      <BeyondKerala />
      <PlanSection />
      <Faq />
      <CompareBar />
      <CompareDialog />
    </>
  );
}
