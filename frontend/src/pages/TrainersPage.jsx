import Trainers from "@/components/sections/Trainers";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { Award } from "lucide-react";

export default function TrainersPage() {
    const [trainers, setTrainers] = useState([]);

    useEffect(() => {
        api.get("/trainers").then(({ data }) => setTrainers(data)).catch(() => {});
    }, []);

    return (
        <>
            <section className="pt-24 pb-12 bg-surface">
                <div className="container-x">
                    <p className="text-overline mb-4">The Team</p>
                    <h1 className="font-heading text-5xl sm:text-6xl font-bold leading-[0.95] tracking-tighter uppercase">
                        Coaches Who <br /> Move The Needle.
                    </h1>
                </div>
            </section>

            <Trainers />

            <section className="section-y bg-surface">
                <div className="container-x">
                    <p className="text-overline mb-4">Credentials</p>
                    <h2 className="font-heading text-3xl sm:text-4xl font-bold leading-[0.95] tracking-tighter uppercase mb-10">
                        Receipts For Every Coach.
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-zinc-900">
                        {trainers.map((t) => (
                            <div key={t.id} className="bg-[#0B0B0B] p-8" data-testid={`trainer-profile-${t.id}`}>
                                <div className="flex items-start gap-5">
                                    <img src={t.image} alt={t.name} className="w-20 h-20 object-cover grayscale" />
                                    <div className="flex-1">
                                        <h3 className="font-heading text-2xl tracking-tight uppercase">{t.name}</h3>
                                        <p className="text-xs font-bold tracking-[0.2em] uppercase text-brand mt-1">
                                            {t.years}+ Years · {t.specialty.join(" / ")}
                                        </p>
                                    </div>
                                </div>
                                <p className="text-sm text-zinc-400 mt-4 leading-relaxed">{t.bio}</p>
                                <div className="mt-5 flex flex-wrap gap-2">
                                    {t.certifications.map((c) => (
                                        <span key={c} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold tracking-[0.2em] uppercase border border-zinc-800 text-zinc-300">
                                            <Award size={10} className="text-brand" /> {c}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
}
