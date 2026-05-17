import { useState } from "react";
import { Link } from "react-router-dom";
import { Dumbbell, Instagram, Facebook, Youtube, Send } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { api, formatApiErrorDetail } from "@/lib/api";

export default function Footer() {
    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);

    const subscribe = async (e) => {
        e.preventDefault();
        if (!email) return;
        setLoading(true);
        try {
            const { data } = await api.post("/newsletter", { email });
            toast.success(data.message || "Subscribed!");
            setEmail("");
        } catch (err) {
            toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Subscription failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <footer className="border-t border-zinc-900 bg-[#070707] mt-24" data-testid="site-footer">
            <div className="container-x py-16 grid grid-cols-1 md:grid-cols-12 gap-12">
                <div className="md:col-span-4">
                    <Link to="/" className="flex items-center gap-2">
                        <span className="w-8 h-8 flex items-center justify-center bg-brand text-white">
                            <Dumbbell size={18} strokeWidth={2.5} />
                        </span>
                        <span className="font-heading text-xl font-bold tracking-wider text-white">
                            IRON<span className="text-brand">FORGE</span>
                        </span>
                    </Link>
                    <p className="mt-4 text-sm text-zinc-400 leading-relaxed max-w-sm">
                        Tactical strength. Modern recovery. A training facility engineered for athletes
                        who refuse to plateau.
                    </p>
                    <div className="flex gap-3 mt-6">
                        {[
                            { Icon: Instagram, label: "instagram" },
                            { Icon: Facebook, label: "facebook" },
                            { Icon: Youtube, label: "youtube" },
                        ].map(({ Icon, label }) => (
                            <a
                                key={label}
                                href={`#${label}`}
                                aria-label={label}
                                data-testid={`social-${label}`}
                                className="w-9 h-9 flex items-center justify-center border border-zinc-800 hover:border-brand hover:text-brand transition-colors text-zinc-400"
                            >
                                <Icon size={16} />
                            </a>
                        ))}
                    </div>
                </div>

                <div className="md:col-span-2">
                    <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-brand mb-4">Explore</h4>
                    <ul className="space-y-2 text-sm text-zinc-400">
                        <li><Link to="/classes" className="hover:text-white">Classes</Link></li>
                        <li><Link to="/membership" className="hover:text-white">Membership</Link></li>
                        <li><Link to="/trainers" className="hover:text-white">Trainers</Link></li>
                        <li><Link to="/blog" className="hover:text-white">Blog</Link></li>
                    </ul>
                </div>

                <div className="md:col-span-2">
                    <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-brand mb-4">Visit</h4>
                    <ul className="space-y-2 text-sm text-zinc-400">
                        <li>312 Forge Street</li>
                        <li>Brooklyn, NY 11201</li>
                        <li>Open 24/7</li>
                        <li>+1 (212) 555-0114</li>
                    </ul>
                </div>

                <div className="md:col-span-4">
                    <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-brand mb-4">The Briefing</h4>
                    <p className="text-sm text-zinc-400 mb-4">
                        Weekly programming insights, member transformations and exclusive offers.
                    </p>
                    <form onSubmit={subscribe} className="flex gap-2" data-testid="newsletter-form">
                        <Input
                            type="email"
                            placeholder="you@athlete.io"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="bg-[#0F0F0F] border-zinc-800 rounded-sm text-white"
                            data-testid="newsletter-email-input"
                        />
                        <Button
                            type="submit"
                            disabled={loading}
                            className="bg-brand hover:bg-brand-hover rounded-sm"
                            data-testid="newsletter-submit-btn"
                        >
                            <Send size={16} />
                        </Button>
                    </form>
                </div>
            </div>
            <div className="border-t border-zinc-900">
                <div className="container-x py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-500">
                    <p>© {new Date().getFullYear()} IronForge Athletics. Forged for performance.</p>
                    <div className="flex gap-4">
                        <a href="#privacy" className="hover:text-white">Privacy</a>
                        <a href="#terms" className="hover:text-white">Terms</a>
                        <a href="#waiver" className="hover:text-white">Waiver</a>
                    </div>
                </div>
            </div>
        </footer>
    );
}
