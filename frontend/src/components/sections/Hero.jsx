import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowRight, ChevronDown, Play } from "lucide-react";
import { api } from "@/lib/api";

const HERO_BG = "https://static.prod-images.emergentagent.com/jobs/2ddc081b-4438-44dc-b2f7-4ae689450767/images/9d8ae12c31f454460efb544b5d8a16feb90d8504d2188446dae4743c7c38fe89.png";

function Stat({ value, label, suffix = "" }) {
    return (
        <div className="flex flex-col" data-testid={`stat-${label.toLowerCase().replace(/\s/g, "-")}`}>
            <span className="font-heading text-3xl sm:text-4xl font-bold text-white">{value}{suffix}</span>
            <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-zinc-500 mt-1">{label}</span>
        </div>
    );
}

export default function Hero() {
    const [stats, setStats] = useState({ members: 10248, classes_per_week: 96, trainers: 4, rating: 4.9 });

    useEffect(() => {
        api.get("/stats").then(({ data }) => setStats(data)).catch(() => {});
    }, []);

    return (
        <section className="relative min-h-screen w-full overflow-hidden flex items-center" data-testid="hero-section">
            <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${HERO_BG})` }}
                aria-hidden
            />
            <div className="absolute inset-0 bg-gradient-to-br from-black/85 via-black/60 to-black/80" aria-hidden />
            <div className="absolute inset-0 grid-bg opacity-50" aria-hidden />

            <div className="container-x relative z-10 py-32">
                <div className="max-w-3xl">
                    <p className="text-overline mb-6 animate-fade-up" style={{ animationDelay: "100ms" }}>
                        <span className="inline-block w-8 h-px bg-brand align-middle mr-3" />
                        Tactical Performance Facility — Est. 2014
                    </p>
                    <h1
                        className="font-heading text-5xl sm:text-7xl lg:text-8xl font-bold leading-[0.95] tracking-tighter uppercase animate-fade-up"
                        style={{ animationDelay: "200ms" }}
                    >
                        Forge The <br />
                        <span className="text-brand">Strongest</span> <br />
                        Version Of You
                    </h1>
                    <p
                        className="mt-8 max-w-xl text-lg text-zinc-300 leading-relaxed animate-fade-up"
                        style={{ animationDelay: "350ms" }}
                    >
                        Elite coaches. Surgical programming. 24/7 access to a 12,000 sqft facility
                        engineered for athletes who refuse to settle for ordinary results.
                    </p>

                    <div className="mt-10 flex flex-wrap items-center gap-4 animate-fade-up" style={{ animationDelay: "500ms" }}>
                        <Link to="/membership">
                            <Button
                                size="lg"
                                className="bg-brand hover:bg-brand-hover text-white rounded-sm font-semibold uppercase tracking-wider h-12 px-8 animate-glow-pulse"
                                data-testid="hero-cta-trial"
                            >
                                Start Free Trial <ArrowRight size={16} />
                            </Button>
                        </Link>
                        <Link to="/classes">
                            <Button
                                size="lg"
                                variant="outline"
                                className="border-white/40 bg-transparent text-white hover:bg-white hover:text-black rounded-sm font-semibold uppercase tracking-wider h-12 px-8"
                                data-testid="hero-cta-schedule"
                            >
                                <Play size={14} /> View Schedule
                            </Button>
                        </Link>
                    </div>

                    <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-8 max-w-2xl animate-fade-up" style={{ animationDelay: "700ms" }}>
                        <Stat value={`${(stats.members / 1000).toFixed(1)}K`} suffix="+" label="Members" />
                        <Stat value={stats.classes_per_week} suffix="+" label="Classes / wk" />
                        <Stat value="24/7" label="Access" />
                        <Stat value={stats.rating} label="Member rating" />
                    </div>
                </div>
            </div>

            <a
                href="#about"
                className="hidden sm:flex absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex-col items-center gap-2 text-zinc-400 hover:text-brand transition-colors"
                aria-label="Scroll down"
                data-testid="hero-scroll-indicator"
            >
                <span className="text-[10px] tracking-[0.3em] uppercase">Scroll</span>
                <ChevronDown size={20} className="animate-bounce-y" />
            </a>
        </section>
    );
}
