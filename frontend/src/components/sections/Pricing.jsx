import { useState } from "react";
import { Check, Zap, Loader2 } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { api, formatApiErrorDetail } from "@/lib/api";
import { toast } from "sonner";
import useScrollReveal from "@/hooks/useScrollReveal";

const TIERS = [
    {
        id: "basic",
        name: "Basic",
        tagline: "For self-starters.",
        monthly: 29,
        annual: 290,
        features: [
            "24/7 facility access",
            "Open gym & all equipment",
            "Locker room + showers",
            "Mobile app workouts",
        ],
        cta: "Start Basic",
    },
    {
        id: "standard",
        name: "Standard",
        tagline: "Most popular.",
        monthly: 59,
        annual: 590,
        features: [
            "Everything in Basic",
            "Unlimited group classes",
            "Recovery zone (sauna, ice)",
            "1 InBody scan / month",
            "Member events",
        ],
        cta: "Go Standard",
        featured: true,
    },
    {
        id: "premium",
        name: "Premium",
        tagline: "Full transformation.",
        monthly: 99,
        annual: 990,
        features: [
            "Everything in Standard",
            "2 PT sessions / month",
            "Personalized programming",
            "Nutrition plan + macros",
            "Priority class booking",
            "Guest passes (4 / month)",
        ],
        cta: "Go Premium",
    },
];

export default function Pricing() {
    const [annual, setAnnual] = useState(false);
    const [loading, setLoading] = useState(null);
    const rootRef = useScrollReveal();

    const checkout = async (tier) => {
        setLoading(tier);
        try {
            const { data } = await api.post("/checkout/session", {
                tier,
                billing: annual ? "annual" : "monthly",
                origin_url: window.location.origin,
            });
            window.location.href = data.url;
        } catch (e) {
            setLoading(null);
            toast.error(formatApiErrorDetail(e.response?.data?.detail) || "Checkout failed");
        }
    };

    return (
        <section ref={rootRef} id="membership" className="section-y bg-surface relative overflow-hidden" data-testid="pricing-section">
            <div className="container-x">
                <div className="text-center mb-12 scroll-reveal">
                    <p className="text-overline mb-4">Membership</p>
                    <h2 className="font-heading text-4xl sm:text-5xl font-bold leading-[0.95] tracking-tighter uppercase">
                        Pick The Tier <br /> That Fits Your Mission.
                    </h2>
                    <p className="mt-6 max-w-xl mx-auto text-zinc-400">
                        No contracts. Pause anytime. Cancel anytime. Built around your training, not our bottom line.
                    </p>

                    <div className="mt-8 inline-flex items-center gap-4 bg-[#0F0F0F] border border-zinc-800 px-5 py-3" data-testid="pricing-toggle-wrap">
                        <span className={`text-xs font-bold uppercase tracking-[0.2em] ${!annual ? "text-white" : "text-zinc-500"}`}>Monthly</span>
                        <Switch checked={annual} onCheckedChange={setAnnual} data-testid="pricing-toggle" />
                        <span className={`text-xs font-bold uppercase tracking-[0.2em] ${annual ? "text-white" : "text-zinc-500"}`}>
                            Annual <span className="text-brand">— save 17%</span>
                        </span>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {TIERS.map((t, i) => (
                        <div
                            key={t.id}
                            className={`relative scroll-reveal p-8 flex flex-col ${
                                t.featured
                                    ? "bg-[#0E0E0E] border border-brand shadow-[0_0_60px_rgba(0,102,255,0.18)] lg:-translate-y-4"
                                    : "bg-[#0B0B0B] border border-zinc-900"
                            }`}
                            style={{ transitionDelay: `${i * 80}ms` }}
                            data-testid={`pricing-card-${t.id}`}
                        >
                            {t.featured && (
                                <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand text-white text-[10px] font-bold tracking-[0.25em] uppercase px-3 py-1">
                                    Most Popular
                                </span>
                            )}
                            <div className="flex items-center justify-between">
                                <h3 className="font-heading text-2xl font-bold tracking-tight">{t.name}</h3>
                                {t.featured && <Zap size={18} className="text-brand fill-brand" />}
                            </div>
                            <p className="text-sm text-zinc-500 mt-1">{t.tagline}</p>

                            <div className="my-6">
                                <span className="font-heading text-5xl font-bold tracking-tighter">
                                    ${annual ? t.annual : t.monthly}
                                </span>
                                <span className="text-zinc-500 text-sm ml-2">/{annual ? "year" : "month"}</span>
                            </div>

                            <ul className="space-y-3 mb-8 flex-1">
                                {t.features.map((f) => (
                                    <li key={f} className="flex items-start gap-2 text-sm text-zinc-300">
                                        <Check size={16} className="text-brand mt-0.5 shrink-0" />
                                        <span>{f}</span>
                                    </li>
                                ))}
                            </ul>

                            <Button
                                onClick={() => checkout(t.id)}
                                disabled={loading === t.id}
                                className={`w-full uppercase tracking-wider font-semibold rounded-sm h-12 ${
                                    t.featured
                                        ? "bg-brand hover:bg-brand-hover text-white"
                                        : "bg-white text-black hover:bg-zinc-200"
                                }`}
                                data-testid={`pricing-cta-${t.id}`}
                            >
                                {loading === t.id && <Loader2 size={16} className="animate-spin mr-2" />}
                                {t.cta}
                            </Button>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
