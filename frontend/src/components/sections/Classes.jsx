import { useEffect, useState } from "react";
import { Flame, Clock, User, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import useScrollReveal from "@/hooks/useScrollReveal";

const CATEGORIES = ["All", "HIIT", "Strength", "Yoga", "Cardio", "Boxing"];

function IntensityDots({ level }) {
    return (
        <div className="flex gap-1" aria-label={`Intensity ${level} of 5`}>
            {Array.from({ length: 5 }).map((_, i) => (
                <Flame
                    key={i}
                    size={12}
                    className={i < level ? "text-brand fill-brand" : "text-zinc-700"}
                />
            ))}
        </div>
    );
}

export default function Classes({ heading = true }) {
    const [category, setCategory] = useState("All");
    const [classes, setClasses] = useState([]);
    const rootRef = useScrollReveal();

    useEffect(() => {
        const q = category === "All" ? "" : `?category=${category}`;
        api.get(`/classes${q}`).then(({ data }) => setClasses(data)).catch(() => {});
    }, [category]);

    return (
        <section ref={rootRef} className="section-y bg-[#080808] relative" data-testid="classes-section">
            <div className="container-x">
                {heading && (
                    <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between mb-12 gap-6 scroll-reveal">
                        <div>
                            <p className="text-overline mb-4">The Programming</p>
                            <h2 className="font-heading text-4xl sm:text-5xl font-bold leading-[0.95] tracking-tighter uppercase">
                                Classes Engineered <br /> For Real Results.
                            </h2>
                        </div>
                        <p className="text-zinc-400 max-w-md text-sm">
                            Six core modalities. Built by coaches, refined by 10,000+ hours of athlete data,
                            delivered with intensity dialed to your level.
                        </p>
                    </div>
                )}

                <div className="flex flex-wrap gap-2 mb-10 scroll-reveal" data-testid="classes-filter">
                    {CATEGORIES.map((c) => (
                        <button
                            key={c}
                            onClick={() => setCategory(c)}
                            className={`px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] border transition-all ${
                                category === c
                                    ? "bg-brand text-white border-brand"
                                    : "bg-transparent text-zinc-400 border-zinc-800 hover:border-zinc-600 hover:text-white"
                            }`}
                            data-testid={`filter-${c.toLowerCase()}`}
                        >
                            {c}
                        </button>
                    ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                    {classes.map((c, idx) => {
                        const span = idx % 5 === 0 ? "md:col-span-8" : "md:col-span-4";
                        return (
                            <article
                                key={c.id}
                                className={`${span} relative group bg-[#0F0F0F] border border-zinc-900 overflow-hidden scroll-reveal hover:border-brand transition-all duration-500`}
                                style={{ transitionDelay: `${idx * 40}ms` }}
                                data-testid={`class-card-${c.id}`}
                            >
                                <div className="relative aspect-[4/3] overflow-hidden">
                                    <img
                                        src={c.image}
                                        alt={c.name}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-transparent" />
                                    <span className="absolute top-4 left-4 text-[10px] font-bold tracking-[0.25em] uppercase bg-black/70 backdrop-blur px-3 py-1 text-brand">
                                        {c.category}
                                    </span>
                                </div>
                                <div className="p-6">
                                    <h3 className="font-heading text-2xl font-bold tracking-tight">{c.name}</h3>
                                    <p className="text-sm text-zinc-400 mt-2 leading-relaxed line-clamp-2">{c.description}</p>
                                    <div className="flex items-center gap-4 mt-4 text-xs text-zinc-500">
                                        <span className="flex items-center gap-1.5"><Clock size={12} /> {c.duration} min</span>
                                        <span className="flex items-center gap-1.5"><User size={12} /> {c.trainer}</span>
                                        <IntensityDots level={c.intensity} />
                                    </div>
                                    <button className="mt-5 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-brand hover:gap-3 transition-all" data-testid={`class-book-${c.id}`}>
                                        Book Class <ArrowRight size={12} />
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
