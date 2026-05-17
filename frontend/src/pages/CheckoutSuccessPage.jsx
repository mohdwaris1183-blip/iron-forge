import { useEffect, useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

export default function CheckoutSuccessPage() {
    const [params] = useSearchParams();
    const sessionId = params.get("session_id");
    const [status, setStatus] = useState("checking"); // checking | paid | expired | error
    const [details, setDetails] = useState(null);
    const { refresh } = useAuth();

    useEffect(() => {
        if (!sessionId) {
            setStatus("error");
            return;
        }
        let attempts = 0;
        const poll = async () => {
            attempts += 1;
            try {
                const { data } = await api.get(`/checkout/status/${sessionId}`);
                setDetails(data);
                if (data.payment_status === "paid") {
                    setStatus("paid");
                    refresh();
                    return;
                }
                if (data.status === "expired") {
                    setStatus("expired");
                    return;
                }
                if (attempts < 8) setTimeout(poll, 2000);
                else setStatus("error");
            } catch {
                if (attempts < 8) setTimeout(poll, 2500);
                else setStatus("error");
            }
        };
        poll();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sessionId]);

    return (
        <section className="min-h-[80vh] flex items-center justify-center py-24 bg-surface" data-testid="checkout-success">
            <div className="container-x max-w-xl text-center">
                {status === "checking" && (
                    <>
                        <Loader2 size={48} className="text-brand animate-spin mx-auto mb-6" />
                        <h1 className="font-heading text-3xl uppercase tracking-tighter">Verifying payment…</h1>
                        <p className="text-zinc-400 mt-3 text-sm">Hang tight, we're confirming with Stripe.</p>
                    </>
                )}
                {status === "paid" && (
                    <>
                        <CheckCircle2 size={56} className="text-brand mx-auto mb-6" />
                        <p className="text-overline mb-2">Welcome aboard</p>
                        <h1 className="font-heading text-4xl uppercase tracking-tighter">You're In.</h1>
                        <p className="text-zinc-400 mt-4">
                            Membership activated{details?.metadata?.package_name ? ` — ${details.metadata.package_name}` : ""}. Check your email for the welcome kit and locker assignment.
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3 justify-center">
                            <Link to="/dashboard"><Button className="bg-brand hover:bg-brand-hover rounded-sm uppercase tracking-wider font-semibold">Go to Dashboard</Button></Link>
                            <Link to="/classes"><Button variant="outline" className="border-zinc-700 rounded-sm uppercase tracking-wider">Book a class</Button></Link>
                        </div>
                    </>
                )}
                {(status === "expired" || status === "error") && (
                    <>
                        <XCircle size={48} className="text-red-400 mx-auto mb-6" />
                        <h1 className="font-heading text-3xl uppercase tracking-tighter">Payment incomplete</h1>
                        <p className="text-zinc-400 mt-3 text-sm">Your session expired or could not be verified. No charge has been made.</p>
                        <Link to="/membership"><Button className="mt-6 bg-brand hover:bg-brand-hover rounded-sm uppercase tracking-wider font-semibold">Try again</Button></Link>
                    </>
                )}
            </div>
        </section>
    );
}
