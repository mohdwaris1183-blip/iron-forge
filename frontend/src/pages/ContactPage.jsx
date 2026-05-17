import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Phone, Mail, Clock, Loader2 } from "lucide-react";
import { api, formatApiErrorDetail } from "@/lib/api";
import { toast } from "sonner";

const INTERESTS = ["Free trial", "Membership", "Personal training", "Corporate wellness", "Group/teams", "Other"];

export default function ContactPage() {
    const [form, setForm] = useState({ name: "", email: "", phone: "", interest: "", message: "" });
    const [loading, setLoading] = useState(false);
    const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));

    const submit = async (e) => {
        e.preventDefault();
        setLoading(true);
        try {
            const { data } = await api.post("/contact", form);
            toast.success(data.message || "Message received.");
            setForm({ name: "", email: "", phone: "", interest: "", message: "" });
        } catch (err) {
            toast.error(formatApiErrorDetail(err.response?.data?.detail) || "Send failed");
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <section className="pt-24 pb-12 bg-surface">
                <div className="container-x">
                    <p className="text-overline mb-4">Contact</p>
                    <h1 className="font-heading text-5xl sm:text-6xl font-bold leading-[0.95] tracking-tighter uppercase">
                        Visit. Train. <br /> Transform.
                    </h1>
                </div>
            </section>

            <section className="section-y bg-[#080808]">
                <div className="container-x grid grid-cols-1 lg:grid-cols-12 gap-12">
                    <div className="lg:col-span-5 space-y-6">
                        {[
                            { Icon: MapPin, title: "Address", lines: ["312 Forge Street", "Brooklyn, NY 11201"] },
                            { Icon: Phone, title: "Phone", lines: ["+1 (212) 555-0114", "Mon–Sun · 5 AM – 11 PM"] },
                            { Icon: Mail, title: "Email", lines: ["hello@ironforge.com", "support@ironforge.com"] },
                            { Icon: Clock, title: "Hours", lines: ["Members: 24/7 access", "Front desk: 5 AM – 11 PM"] },
                        ].map((item) => (
                            <div key={item.title} className="bg-[#0B0B0B] border border-zinc-900 p-6" data-testid={`contact-info-${item.title.toLowerCase()}`}>
                                <div className="flex items-start gap-4">
                                    <div className="w-10 h-10 flex items-center justify-center bg-brand/10 text-brand shrink-0">
                                        <item.Icon size={18} />
                                    </div>
                                    <div>
                                        <p className="text-overline">{item.title}</p>
                                        {item.lines.map((l) => (
                                            <p key={l} className="text-sm text-zinc-300 mt-1">{l}</p>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        ))}

                        <div className="bg-[#0B0B0B] border border-zinc-900 overflow-hidden">
                            <iframe
                                title="map"
                                src="https://maps.google.com/maps?q=Brooklyn%20NY%2011201&t=&z=14&ie=UTF8&iwloc=&output=embed"
                                className="w-full h-64 grayscale invert"
                                loading="lazy"
                            />
                        </div>
                    </div>

                    <form onSubmit={submit} className="lg:col-span-7 bg-[#0B0B0B] border border-zinc-900 p-8" data-testid="contact-form">
                        <h2 className="font-heading text-2xl tracking-tight uppercase">Send a message</h2>
                        <p className="text-sm text-zinc-400 mt-2">A coach gets back within 24 hours, guaranteed.</p>

                        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <Label className="text-xs uppercase tracking-wider text-zinc-400">Name</Label>
                                <Input value={form.name} onChange={(e) => setField("name", e.target.value)} required className="bg-[#141414] border-zinc-800 rounded-sm mt-1 text-white" data-testid="contact-name" />
                            </div>
                            <div>
                                <Label className="text-xs uppercase tracking-wider text-zinc-400">Email</Label>
                                <Input type="email" value={form.email} onChange={(e) => setField("email", e.target.value)} required className="bg-[#141414] border-zinc-800 rounded-sm mt-1 text-white" data-testid="contact-email" />
                            </div>
                            <div>
                                <Label className="text-xs uppercase tracking-wider text-zinc-400">Phone</Label>
                                <Input value={form.phone} onChange={(e) => setField("phone", e.target.value)} className="bg-[#141414] border-zinc-800 rounded-sm mt-1 text-white" data-testid="contact-phone" />
                            </div>
                            <div>
                                <Label className="text-xs uppercase tracking-wider text-zinc-400">Interest</Label>
                                <Select value={form.interest} onValueChange={(v) => setField("interest", v)}>
                                    <SelectTrigger className="bg-[#141414] border-zinc-800 rounded-sm mt-1 text-white" data-testid="contact-interest">
                                        <SelectValue placeholder="Select..." />
                                    </SelectTrigger>
                                    <SelectContent className="bg-[#141414] border-zinc-800 text-white">
                                        {INTERESTS.map((i) => (
                                            <SelectItem key={i} value={i}>{i}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <div className="mt-4">
                            <Label className="text-xs uppercase tracking-wider text-zinc-400">Message</Label>
                            <Textarea
                                value={form.message}
                                onChange={(e) => setField("message", e.target.value)}
                                rows={6}
                                required
                                className="bg-[#141414] border-zinc-800 rounded-sm mt-1 text-white resize-none"
                                data-testid="contact-message"
                            />
                        </div>
                        <Button
                            type="submit"
                            disabled={loading}
                            className="mt-6 w-full sm:w-auto bg-brand hover:bg-brand-hover text-white rounded-sm uppercase tracking-wider font-semibold h-11 px-8"
                            data-testid="contact-submit-btn"
                        >
                            {loading && <Loader2 size={16} className="animate-spin mr-2" />}
                            Send Message
                        </Button>
                    </form>
                </div>
            </section>
        </>
    );
}
