import Pricing from "@/components/sections/Pricing";
import FAQ from "@/components/sections/FAQ";
import { Check, X } from "lucide-react";

const COMPARE = [
    { feature: "24/7 facility access", basic: true, standard: true, premium: true },
    { feature: "Group classes (unlimited)", basic: false, standard: true, premium: true },
    { feature: "Recovery zone (sauna, ice)", basic: false, standard: true, premium: true },
    { feature: "InBody composition scan", basic: false, standard: "1 / month", premium: "Unlimited" },
    { feature: "Personal training sessions", basic: false, standard: false, premium: "2 / month" },
    { feature: "Custom programming", basic: false, standard: false, premium: true },
    { feature: "Nutrition plan + macros", basic: false, standard: false, premium: true },
    { feature: "Guest passes", basic: false, standard: "1 / month", premium: "4 / month" },
    { feature: "Priority class booking", basic: false, standard: false, premium: true },
    { feature: "Freeze membership", basic: "30 days", standard: "60 days", premium: "90 days" },
];

function Cell({ v }) {
    if (v === true) return <Check size={16} className="text-brand mx-auto" />;
    if (v === false) return <X size={16} className="text-zinc-700 mx-auto" />;
    return <span className="text-sm text-zinc-300">{v}</span>;
}

export default function MembershipPage() {
    return (
        <>
            <section className="pt-24 pb-12 bg-surface">
                <div className="container-x">
                    <p className="text-overline mb-4">Membership</p>
                    <h1 className="font-heading text-5xl sm:text-6xl font-bold leading-[0.95] tracking-tighter uppercase">
                        Pick Your <br /> Tier.
                    </h1>
                </div>
            </section>

            <Pricing />

            <section className="section-y bg-[#080808]">
                <div className="container-x">
                    <div className="max-w-2xl mb-10">
                        <p className="text-overline mb-4">Comparison</p>
                        <h2 className="font-heading text-3xl sm:text-4xl font-bold leading-[0.95] tracking-tighter uppercase">
                            Every Feature, Side-By-Side.
                        </h2>
                    </div>

                    <div className="overflow-x-auto bg-[#0B0B0B] border border-zinc-900" data-testid="comparison-table">
                        <table className="w-full text-left min-w-[640px]">
                            <thead>
                                <tr className="border-b border-zinc-900">
                                    <th className="p-5 text-xs font-bold tracking-[0.2em] uppercase text-zinc-500">Feature</th>
                                    <th className="p-5 text-xs font-bold tracking-[0.2em] uppercase text-center">Basic</th>
                                    <th className="p-5 text-xs font-bold tracking-[0.2em] uppercase text-center text-brand">Standard</th>
                                    <th className="p-5 text-xs font-bold tracking-[0.2em] uppercase text-center">Premium</th>
                                </tr>
                            </thead>
                            <tbody>
                                {COMPARE.map((row, i) => (
                                    <tr key={i} className="border-b border-zinc-900/60 hover:bg-[#101010]">
                                        <td className="p-5 text-sm text-zinc-300">{row.feature}</td>
                                        <td className="p-5 text-center"><Cell v={row.basic} /></td>
                                        <td className="p-5 text-center bg-brand/5"><Cell v={row.standard} /></td>
                                        <td className="p-5 text-center"><Cell v={row.premium} /></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-[#0B0B0B] border border-zinc-900 p-8">
                            <p className="text-overline mb-3">Corporate Wellness</p>
                            <h3 className="font-heading text-2xl tracking-tight">Group rates for teams of 10+</h3>
                            <p className="text-sm text-zinc-400 mt-3">
                                Custom packages for HR programs. 15-40% discounts based on enrollment, onsite trainer visits, and quarterly wellness audits.
                            </p>
                        </div>
                        <div className="bg-[#0B0B0B] border border-zinc-900 p-8">
                            <p className="text-overline mb-3">Freeze Anytime</p>
                            <h3 className="font-heading text-2xl tracking-tight">Travel, injury, life</h3>
                            <p className="text-sm text-zinc-400 mt-3">
                                Freeze your membership for up to 90 days a year with no penalty. Reactivate the moment you're back in town.
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            <FAQ />
        </>
    );
}
