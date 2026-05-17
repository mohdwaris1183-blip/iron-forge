import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import useScrollReveal from "@/hooks/useScrollReveal";

const FAQ_ITEMS = [
    { q: "What are your hours?", a: "Members get 24/7 facility access via biometric entry. Front desk staffed 5 AM – 11 PM daily. Group classes run 6 AM – 9 PM." },
    { q: "Can I cancel anytime?", a: "Yes. Standard and Premium plans are month-to-month with no cancellation fees. Annual plans can be frozen for up to 90 days/year free of charge." },
    { q: "Do you offer day passes?", a: "Absolutely. First day pass is free for anyone who books a facility tour. After that, day passes are $25 each or 4 passes for $75." },
    { q: "Is there parking on site?", a: "Yes — 60 covered spots free for members. Street parking is also abundant and free after 6 PM and on weekends." },
    { q: "Are guests allowed?", a: "Standard members can bring a guest once a month for free. Premium members get 4 guest passes per month, plus free passes for visiting family." },
    { q: "What about lockers and showers?", a: "Daily-use lockers are free. Permanent lockers are available for $19/month and include a Manduka mat, towel service and digital combo lock." },
];

export default function FAQ() {
    const rootRef = useScrollReveal();
    return (
        <section ref={rootRef} className="section-y bg-[#080808] relative" data-testid="faq-section">
            <div className="container-x grid grid-cols-1 lg:grid-cols-12 gap-12">
                <div className="lg:col-span-5 scroll-reveal">
                    <p className="text-overline mb-4">FAQ</p>
                    <h2 className="font-heading text-4xl sm:text-5xl font-bold leading-[0.95] tracking-tighter uppercase">
                        Answers Before <br /> You Even Ask.
                    </h2>
                    <p className="mt-6 text-zinc-400 max-w-md">
                        Still have questions?{" "}
                        <a href="/contact" className="text-brand underline-offset-4 hover:underline">Drop us a message</a>{" "}
                        and a coach will get back within 24 hours.
                    </p>
                </div>

                <div className="lg:col-span-7 scroll-reveal">
                    <Accordion type="single" collapsible className="space-y-2" data-testid="faq-accordion">
                        {FAQ_ITEMS.map((item, i) => (
                            <AccordionItem key={i} value={`item-${i}`} className="bg-[#0B0B0B] border border-zinc-900 px-6 data-[state=open]:border-brand transition-colors">
                                <AccordionTrigger className="font-heading text-base sm:text-lg uppercase tracking-tight text-left hover:no-underline py-5" data-testid={`faq-trigger-${i}`}>
                                    {item.q}
                                </AccordionTrigger>
                                <AccordionContent className="text-zinc-400 leading-relaxed pb-5">
                                    {item.a}
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </div>
            </div>
        </section>
    );
}
