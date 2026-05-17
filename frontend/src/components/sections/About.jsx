import { useEffect, useRef, useState } from "react";
import { Cpu, ShieldCheck, Clock, Users } from "lucide-react";
import useScrollReveal from "@/hooks/useScrollReveal";

const ABOUT_IMG = "https://images.unsplash.com/photo-1637430308606-86576d8fef3c?crop=entropy&cs=srgb&fm=jpg&w=940";

function Counter({ to, suffix = "", duration = 1800 }) {
    const [val, setVal] = useState(0);
    const ref = useRef(null);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const io = new IntersectionObserver((entries) => {
            entries.forEach((e) => {
                if (e.isIntersecting) {
                    const start = performance.now();
                    const tick = (now) => {
                        const p = Math.min((now - start) / duration, 1);
                        const eased = 1 - Math.pow(1 - p, 3);
                        setVal(Math.round(to * eased));
                        if (p < 1) requestAnimationFrame(tick);
                    };
                    requestAnimationFrame(tick);
                    io.disconnect();
                }
            });
        }, { threshold: 0.3 });
        io.observe(el);
        return () => io.disconnect();
    }, [to, duration]);
    return <span ref={ref}>{val}{suffix}</span>;
}

const values = [
    { Icon: Cpu, title: "Smart Equipment", desc: "Tonal-grade machines, force plates, velocity-based training tools." },
    { Icon: ShieldCheck, title: "Expert Coaches", desc: "NSCA, USAW and FMS-certified coaches with 8+ years experience." },
    { Icon: Clock, title: "24/7 Access", desc: "Train on your schedule — biometric entry, never locked out." },
    { Icon: Users, title: "Community", desc: "Open-gym culture, monthly competitions, no intimidation." },
];

export default function About() {
    const rootRef = useScrollReveal();
    return (
        <section id="about" ref={rootRef} className="section-y bg-surface relative" data-testid="about-section">
            <div className="container-x grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                <div className="lg:col-span-5 scroll-reveal">
                    <div className="relative aspect-[4/5] overflow-hidden border border-zinc-800">
                        <img src={ABOUT_IMG} alt="Athletes training" className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700" />
                        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black to-transparent">
                            <p className="text-overline mb-2">Since 2014</p>
                            <p className="font-heading text-2xl">
                                <Counter to={12} />,<Counter to={400} /> sqft
                            </p>
                            <p className="text-xs text-zinc-400">Of pure training real estate</p>
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-7 scroll-reveal">
                    <p className="text-overline mb-4">Why IronForge</p>
                    <h2 className="font-heading text-4xl sm:text-5xl font-bold leading-[0.95] tracking-tighter uppercase">
                        Training That Earns <br /> Your Results.
                    </h2>
                    <p className="mt-6 text-zinc-400 leading-relaxed max-w-xl">
                        We're not a fitness app. We're not a chain. We're a coach-led facility where
                        every member gets programming built around their goals, biomechanics and recovery capacity.
                    </p>

                    <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-px bg-zinc-900">
                        {values.map(({ Icon, title, desc }) => (
                            <div key={title} className="bg-[#0B0B0B] p-6 hover:bg-[#101010] transition-colors group" data-testid={`value-${title.toLowerCase().replace(/\s/g, '-')}`}>
                                <div className="w-10 h-10 flex items-center justify-center bg-brand/10 text-brand mb-4 group-hover:bg-brand group-hover:text-white transition-colors">
                                    <Icon size={20} strokeWidth={2} />
                                </div>
                                <h3 className="font-heading text-lg tracking-tight uppercase">{title}</h3>
                                <p className="mt-2 text-sm text-zinc-400">{desc}</p>
                            </div>
                        ))}
                    </div>

                    <div className="mt-10 grid grid-cols-3 gap-6 pt-8 border-t border-zinc-900">
                        <div>
                            <p className="font-heading text-3xl font-bold text-brand"><Counter to={15} suffix="+" /></p>
                            <p className="text-[10px] tracking-[0.25em] uppercase text-zinc-500 mt-1">Years of programming</p>
                        </div>
                        <div>
                            <p className="font-heading text-3xl font-bold text-brand"><Counter to={5000} suffix="+" /></p>
                            <p className="text-[10px] tracking-[0.25em] uppercase text-zinc-500 mt-1">Transformations</p>
                        </div>
                        <div>
                            <p className="font-heading text-3xl font-bold text-brand"><Counter to={42} /></p>
                            <p className="text-[10px] tracking-[0.25em] uppercase text-zinc-500 mt-1">Coaches certified</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
