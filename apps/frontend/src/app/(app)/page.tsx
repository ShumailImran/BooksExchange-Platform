import { HeroSection } from "@/components/landing/HeroSection";
import { HowItWorksLedger } from "@/components/landing/HowItWorksLedger";
import { FeaturedCatalogue } from "@/components/landing/FeaturedCatalogue";
import { StallsPreviewSection } from "@/components/landing/StallsPreviewSection";
import { FaqSection } from "@/components/landing/FaqSection";
import { TestimonialNote } from "@/components/landing/TestimonialNote";
import { CommunityCTA } from "@/components/landing/CommunityCTA";

export const metadata = {
  title: "BooksExchange — Physical Book Swapping & Living Passports",
  description:
    "An archival, point-based community for physical book lovers. Track living book passports, swap books, and connect at neighborhood exchange stalls.",
};

export default function LandingPage() {
  return (
    <div className="flex flex-col w-full">
      <HeroSection />
      <HowItWorksLedger />
      <FeaturedCatalogue />
      <StallsPreviewSection />
      <FaqSection />
      <TestimonialNote />
      <CommunityCTA />
    </div>
  );
}
