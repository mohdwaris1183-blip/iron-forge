import { Star, Quote } from "lucide-react";
import useScrollReveal from "@/hooks/useScrollReveal";

const REVIEWS = [
    {
        name: "Maya Okonkwo",
        result: "−42 lbs · +180 lbs squat",
        quote: "The coaching is surgical. I came in unable to deadlift the bar. Eleven months later I pulled 315 at member showcase. The community is everything.",
        rating: 5,
        photo: "https://images.unsplash.com/photo-1548690312-e3b507d8c110?crop=entropy&cs=srgb&fm=jpg&w=400",
    },
    {
        name: "Theo Brennan",
        result: "First marathon · sub 3:30",
        quote: "I joined for general fitness. The Endurance program rebuilt my cardio engine. Boston qualifier on first attempt. Coach Marcus is a savant.",
        rating: 5,
        photo: "https://images.unsplash.com/photo-1704223523169-52feeed90365?crop=entropy&cs=srgb&fm=jpg&w=400",
    },
    {
        name: "Priya Sharma",
        result: "Postpartum return to lifting",
        quote: "Coach Anika built a 16-week pelvic floor and core protocol after my second pregnancy. I'm stronger now than before I was pregnant.",
        rating: 5,
        photo: "https://images.pexels.com/photos/3912944/pexels-photo-3912944.jpeg?auto=compress&cs=tinysrgb&w=400",
    },
    {
        name: "James Hartwell",
        result: "Down 28 lbs · Combat ready",
        quote: "Diego runs the most disciplined boxing program I've trained under, and I've trained under three. The conditioning is brutal in the best way.",
        rating: 5,
        photo: "https://images.pexels.com/photos/10960029/pexels-photo-10960029.jpeg?auto=compress&cs=tinysrgb&w=400",
    },
];

export default function Testimonials() {
    const rootRef = useScrollReveal();
    return (
        <section ref={rootRef} className="section-y bg-surface relative" data-testid="testimonials-section">
            <div className="container-x">
                <div className="max-w-2xl mb-12 scroll-reveal">
                    <p className="text-overline mb-4">Member Stories</p>
                    <h2 className="font-heading text-4xl sm:text-5xl font-bold leading-[0.95] tracking-tighter uppercase">
                        Real People. <br /> Receipts To Prove It.
                    </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {REVIEWS.map((r, i) => (
                        <article
                            key={r.name}
                            className="relative bg-[#0B0B0B] border border-zinc-900 p-8 hover:border-brand transition-all scroll-reveal"
                            style={{ transitionDelay: `${i * 80}ms` }}
                            data-testid={`testimonial-${i}`}
                        >
                            <Quote size={28} className="text-brand/40 mb-4" />
                            <p className="text-zinc-200 text-base leading-relaxed">"{r.quote}"</p>

                            <div className="mt-6 flex items-center gap-4 pt-6 border-t border-zinc-900">
                                <img src={r.photo} alt={r.name} className="w-12 h-12 object-cover grayscale" />
                                <div className="flex-1">
                                    <p className="font-heading text-base tracking-tight">{r.name}</p>
                                    <p className="text-[10px] uppercase tracking-[0.2em] text-brand mt-0.5">{r.result}</p>
                                </div>
                                <div className="flex gap-0.5">
                                    {Array.from({ length: r.rating }).map((_, k) => (
                                        <Star key={k} size={12} className="text-brand fill-brand" />
                                    ))}
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}
