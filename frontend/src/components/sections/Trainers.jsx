import { useEffect, useState } from "react";
import { Instagram, ArrowUpRight } from "lucide-react";
import { api } from "@/lib/api";
import useScrollReveal from "@/hooks/useScrollReveal";

export default function Trainers() {
    const [trainers, setTrainers] = useState([]);
    const rootRef = useScrollReveal();

    useEffect(() => {
        api.get("/trainers").then(({ data }) => setTrainers(data)).catch(() => {});
    }, []);

    return (
        <section ref={rootRef} className="section-y bg-[#080808] relative" data-testid="trainers-section">
            <div className="container-x">
                <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between mb-12 gap-6 scroll-reveal">
                    <div>
                        <p className="text-overline mb-4">Coaches</p>
                        <h2 className="font-heading text-4xl sm:text-5xl font-bold leading-[0.95] tracking-tighter uppercase">
                            Coaches Who've <br /> Been In The Arena.
                        </h2>
                    </div>
                    <p className="text-zinc-400 max-w-md text-sm">
                        Former competitors and active practitioners. Every coach holds at least two certifications and 8+ years of in-field experience.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {trainers.map((t, i) => (
                        <div
                            key={t.id}
                            className="group relative bg-[#0B0B0B] border border-zinc-900 hover:border-brand transition-all duration-500 scroll-reveal overflow-hidden"
                            style={{ transitionDelay: `${i * 60}ms` }}
                            data-testid={`trainer-card-${t.id}`}
                        >
                            <div className="aspect-[3/4] overflow-hidden">
                                <img
                                    src={t.image}
                                    alt={t.name}
                                    className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-105 transition-all duration-700"
                                />
                            </div>
                            <div className="p-5">
                                <div className="flex items-start justify-between">
                                    <div>
                                        <h3 className="font-heading text-xl tracking-tight uppercase">{t.name}</h3>
                                        <p className="text-xs text-brand font-bold tracking-[0.2em] uppercase mt-1">
                                            {t.specialty.join(" / ")}
                                        </p>
                                    </div>
                                    <a href="#" aria-label="Instagram" className="text-zinc-500 hover:text-brand">
                                        <Instagram size={16} />
                                    </a>
                                </div>
                                <p className="text-xs text-zinc-400 mt-3 leading-relaxed line-clamp-2">{t.bio}</p>
                                <button className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.2em] uppercase text-white hover:text-brand transition-colors" data-testid={`trainer-view-${t.id}`}>
                                    View Profile <ArrowUpRight size={12} />
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}
