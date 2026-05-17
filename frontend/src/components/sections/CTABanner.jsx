import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import useScrollReveal from "@/hooks/useScrollReveal";

const TEXTURE = "https://static.prod-images.emergentagent.com/jobs/2ddc081b-4438-44dc-b2f7-4ae689450767/images/f66173c8201641e94332d24a27e2607a8f2ae4722f0ab32d8cbc771966500e76.png";

export default function CTABanner() {
    const rootRef = useScrollReveal();
    return (
        <section ref={rootRef} className="py-20 sm:py-28 relative overflow-hidden" data-testid="cta-banner">
            <div className="absolute inset-0 bg-cover bg-center opacity-30" style={{ backgroundImage: `url(${TEXTURE})` }} aria-hidden />
            <div className="absolute inset-0 bg-gradient-to-br from-brand/30 via-black to-black" aria-hidden />
            <div className="container-x relative z-10 text-center scroll-reveal">
                <Sparkles className="mx-auto text-brand mb-6" size={28} />
                <h2 className="font-heading text-4xl sm:text-6xl font-bold leading-[0.95] tracking-tighter uppercase max-w-3xl mx-auto">
                    Ready To Forge <br /> Your Comeback?
                </h2>
                <p className="mt-6 max-w-xl mx-auto text-zinc-300">
                    Claim a free day pass — full facility access, one group class, no commitment.
                    Only <span className="text-brand font-bold">14 spots</span> available this week.
                </p>
                <Link to="/membership" className="inline-block mt-8">
                    <Button
                        size="lg"
                        className="bg-brand hover:bg-brand-hover text-white rounded-sm h-13 px-10 uppercase tracking-wider font-semibold animate-glow-pulse"
                        data-testid="cta-banner-btn"
                    >
                        Claim Free Day Pass <ArrowRight size={16} />
                    </Button>
                </Link>
            </div>
        </section>
    );
}
