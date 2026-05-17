import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Calendar, Clock, ArrowUpRight, Search } from "lucide-react";
import { Input } from "@/components/ui/input";

const CATS = ["All", "Workouts", "Nutrition", "Mental Health", "Success Stories"];

export default function BlogPage() {
    const [posts, setPosts] = useState([]);
    const [cat, setCat] = useState("All");
    const [q, setQ] = useState("");

    useEffect(() => {
        const qs = cat === "All" ? "" : `?category=${encodeURIComponent(cat)}`;
        api.get(`/blog${qs}`).then(({ data }) => setPosts(data)).catch(() => {});
    }, [cat]);

    const filtered = posts.filter((p) =>
        q ? p.title.toLowerCase().includes(q.toLowerCase()) || p.excerpt.toLowerCase().includes(q.toLowerCase()) : true
    );

    return (
        <>
            <section className="pt-24 pb-12 bg-surface">
                <div className="container-x">
                    <p className="text-overline mb-4">Field Notes</p>
                    <h1 className="font-heading text-5xl sm:text-6xl font-bold leading-[0.95] tracking-tighter uppercase">
                        Read. Apply. <br /> Adapt.
                    </h1>
                </div>
            </section>

            <section className="section-y bg-[#080808]">
                <div className="container-x">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-10">
                        <div className="flex flex-wrap gap-2" data-testid="blog-filter">
                            {CATS.map((c) => (
                                <button
                                    key={c}
                                    onClick={() => setCat(c)}
                                    className={`px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] border transition-all ${
                                        cat === c ? "bg-brand text-white border-brand" : "border-zinc-800 text-zinc-400 hover:text-white"
                                    }`}
                                    data-testid={`blog-cat-${c.toLowerCase().replace(/\s/g, '-')}`}
                                >
                                    {c}
                                </button>
                            ))}
                        </div>
                        <div className="relative w-full md:w-80">
                            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                            <Input
                                value={q}
                                onChange={(e) => setQ(e.target.value)}
                                placeholder="Search articles…"
                                className="bg-[#141414] border-zinc-800 rounded-sm pl-9 text-white"
                                data-testid="blog-search"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filtered.map((p) => (
                            <article key={p.id} className="group bg-[#0B0B0B] border border-zinc-900 hover:border-brand transition-all duration-500 overflow-hidden" data-testid={`blog-page-card-${p.id}`}>
                                <div className="aspect-[16/10] overflow-hidden">
                                    <img src={p.image} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                                </div>
                                <div className="p-6">
                                    <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-brand">{p.category}</span>
                                    <h3 className="font-heading text-xl mt-3 tracking-tight uppercase leading-snug">{p.title}</h3>
                                    <p className="text-sm text-zinc-400 mt-3 leading-relaxed">{p.excerpt}</p>
                                    <div className="flex items-center justify-between mt-5 text-[11px] text-zinc-500">
                                        <span className="flex items-center gap-1.5"><Calendar size={12} />{p.published_at}</span>
                                        <span className="flex items-center gap-1.5"><Clock size={12} />{p.read_time} min</span>
                                    </div>
                                    <button className="mt-5 inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.2em] uppercase text-white hover:text-brand">
                                        Read article <ArrowUpRight size={12} />
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                    {filtered.length === 0 && (
                        <p className="text-center text-zinc-500 mt-10">No articles match your filter.</p>
                    )}
                </div>
            </section>
        </>
    );
}
