import Hero from "@/components/sections/Hero";
import About from "@/components/sections/About";
import Classes from "@/components/sections/Classes";
import Pricing from "@/components/sections/Pricing";
import Trainers from "@/components/sections/Trainers";
import Testimonials from "@/components/sections/Testimonials";
import BMICalculator from "@/components/sections/BMICalculator";
import BlogPreview from "@/components/sections/BlogPreview";
import FAQ from "@/components/sections/FAQ";
import CTABanner from "@/components/sections/CTABanner";

export default function HomePage() {
    return (
        <>
            <Hero />
            <About />
            <Classes />
            <Pricing />
            <Trainers />
            <Testimonials />
            <BMICalculator />
            <BlogPreview />
            <FAQ />
            <CTABanner />
        </>
    );
}
