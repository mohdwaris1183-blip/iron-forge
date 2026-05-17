import { useEffect, useState } from "react";
import { Calendar, Clock, ArrowUpRight } from "lucide-react";
import { api } from "@/lib/api";
import useScrollReveal from "@/hooks/useScrollReveal";

export default function BlogPreview() {
    const [posts, setPosts] = useState([]);
    const rootRef = useScrollReveal();

    useEffect(() => {
        api.get("/blog").then(({ data }) => setPosts(data.slice(0, 3))).catch(() => {});
    }, []);

    return (
        <section ref={rootRef} className="section-y bg-surface" data-testid="blog-preview-section">
            <div className="container-x">
                <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between mb-12 gap-6 scroll-reveal">
                    <div>
                        <p className="text-overline mb-4">Field Notes</p>
                        <h2 className="font-heading text-4xl sm:text-5xl font-bold leading-[0.95] tracking-tighter uppercase">
                            Programming, <br /> Decoded.
                        </h2>
                    </div>
                    <a href="/blog" className="text-xs font-bold tracking-[0.2em] uppercase text-brand inline-flex items-center gap-2 hover:gap-3 transition-all">
                        Read all articles <ArrowUpRight size={14} />
                    </a>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {posts.map((p, i) => (
                        <article
                            key={p.id}
                            className="group bg-[#0B0B0B] border border-zinc-900 hover:border-brand transition-all duration-500 scroll-reveal overflow-hidden"
                            style={{ transitionDelay: `${i * 80}ms` }}
                            data-testid={`blog-card-${p.id}`}
                        >
                            <div className="aspect-[16/10] overflow-hidden">
                                <img src={p.image} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                            </div>
                            <div className="p-6">
                                <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-brand">{p.category}</span>
                                <h3 className="font-heading text-xl mt-3 tracking-tight uppercase leading-snug">{p.title}</h3>
                                <p className="text-sm text-zinc-400 mt-3 leading-relaxed line-clamp-2">{p.excerpt}</p>
                                <div className="flex items-center gap-4 mt-5 text-[11px] text-zinc-500">
                                    <span className="flex items-center gap-1.5"><Calendar size={12} />{p.published_at}</span>
                                    <span className="flex items-center gap-1.5"><Clock size={12} />{p.read_time} min read</span>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
