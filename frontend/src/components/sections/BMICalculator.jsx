import { useMemo, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Activity, ArrowRight } from "lucide-react";
import useScrollReveal from "@/hooks/useScrollReveal";

const CATEGORIES = [
    { max: 18.5, label: "Underweight", color: "#60A5FA" },
    { max: 25, label: "Healthy", color: "#22C55E" },
    { max: 30, label: "Overweight", color: "#F59E0B" },
    { max: 100, label: "Obese", color: "#EF4444" },
];

function categorize(bmi) {
    for (const c of CATEGORIES) if (bmi < c.max) return c;
    return CATEGORIES[CATEGORIES.length - 1];
}

export default function BMICalculator() {
    const [unit, setUnit] = useState("metric");
    const [height, setHeight] = useState(175);
    const [weight, setWeight] = useState(72);
    const [age, setAge] = useState(28);
    const rootRef = useScrollReveal();

    const bmi = useMemo(() => {
        if (!height || !weight) return null;
        let h = parseFloat(height);
        let w = parseFloat(weight);
        if (unit === "imperial") {
            h = h * 2.54;
            w = w * 0.453592;
        }
        const v = w / ((h / 100) ** 2);
        return isFinite(v) ? v : null;
    }, [height, weight, unit]);

    const cat = bmi ? categorize(bmi) : null;
    const pct = bmi ? Math.min((bmi / 40) * 100, 100) : 0;

    return (
        <section ref={rootRef} className="section-y bg-[#080808] relative" data-testid="bmi-section">
            <div className="container-x">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    <div className="scroll-reveal">
                        <p className="text-overline mb-4">Fitness Tool</p>
                        <h2 className="font-heading text-4xl sm:text-5xl font-bold leading-[0.95] tracking-tighter uppercase">
                            Run The <br /> Numbers.
                        </h2>
                        <p className="mt-6 text-zinc-400 max-w-md">
                            Body Mass Index is a starting point — not a destination. Use it to set a baseline,
                            then let our coaches design programming that gets you to your real goals.
                        </p>

                        <div className="mt-8 flex gap-2">
                            {["metric", "imperial"].map((u) => (
                                <button
                                    key={u}
                                    onClick={() => setUnit(u)}
                                    className={`px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] border ${
                                        unit === u ? "bg-brand text-white border-brand" : "border-zinc-800 text-zinc-400 hover:text-white"
                                    }`}
                                    data-testid={`bmi-unit-${u}`}
                                >
                                    {u}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="bg-[#0B0B0B] border border-zinc-900 p-8 scroll-reveal" data-testid="bmi-calculator">
                        <div className="flex items-center gap-2 text-brand mb-6">
                            <Activity size={18} />
                            <span className="text-xs font-bold tracking-[0.25em] uppercase">BMI Calculator</span>
                        </div>

                        <div className="grid grid-cols-3 gap-4">
                            <div>
                                <Label className="text-[10px] uppercase tracking-[0.2em] text-zinc-500">Height ({unit === "metric" ? "cm" : "in"})</Label>
                                <Input
                                    type="number"
                                    value={height}
                                    onChange={(e) => setHeight(e.target.value)}
                                    className="bg-[#141414] border-zinc-800 rounded-sm mt-2 text-white font-heading text-xl text-center"
                                    data-testid="bmi-height"
                                />
                            </div>
                            <div>
                                <Label className="text-[10px] uppercase tracking-[0.2em] text-zinc-500">Weight ({unit === "metric" ? "kg" : "lb"})</Label>
                                <Input
                                    type="number"
                                    value={weight}
                                    onChange={(e) => setWeight(e.target.value)}
                                    className="bg-[#141414] border-zinc-800 rounded-sm mt-2 text-white font-heading text-xl text-center"
                                    data-testid="bmi-weight"
                                />
                            </div>
                            <div>
                                <Label className="text-[10px] uppercase tracking-[0.2em] text-zinc-500">Age</Label>
                                <Input
                                    type="number"
                                    value={age}
                                    onChange={(e) => setAge(e.target.value)}
                                    className="bg-[#141414] border-zinc-800 rounded-sm mt-2 text-white font-heading text-xl text-center"
                                    data-testid="bmi-age"
                                />
                            </div>
                        </div>

                        <div className="mt-8">
                            <div className="flex items-baseline justify-between mb-3">
                                <span className="text-[10px] uppercase tracking-[0.2em] text-zinc-500">Your BMI</span>
                                <span className="font-heading text-5xl font-bold tracking-tighter" data-testid="bmi-value">
                                    {bmi ? bmi.toFixed(1) : "--"}
                                </span>
                            </div>
                            <div className="h-2 bg-zinc-900 relative overflow-hidden">
                                <div
                                    className="h-full transition-all duration-500"
                                    style={{ width: `${pct}%`, backgroundColor: cat?.color || "#0066FF" }}
                                />
                            </div>
                            <div className="flex justify-between text-[9px] uppercase tracking-[0.2em] text-zinc-600 mt-2">
                                <span>18.5</span><span>25</span><span>30</span><span>40+</span>
                            </div>
                            {cat && (
                                <p className="mt-4 text-sm" data-testid="bmi-category">
                                    Category: <span style={{ color: cat.color }} className="font-bold uppercase tracking-wider">{cat.label}</span>
                                </p>
                            )}
                        </div>

                        <Button className="mt-6 w-full bg-brand hover:bg-brand-hover text-white rounded-sm uppercase tracking-wider font-semibold h-11" data-testid="bmi-cta">
                            Get A Personalized Plan <ArrowRight size={14} />
                        </Button>
                    </div>
                </div>
            </div>
        </section>
    );
}
