import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { api, formatApiErrorDetail } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, X, Trophy, Loader2 } from "lucide-react";
import { toast } from "sonner";

export default function DashboardPage() {
    const { user, loading } = useAuth();
    const [bookings, setBookings] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        if (!loading && !user) navigate("/");
    }, [user, loading, navigate]);

    useEffect(() => {
        if (user) api.get("/bookings/me").then(({ data }) => setBookings(data)).catch(() => {});
    }, [user]);

    const cancel = async (id) => {
        try {
            await api.delete(`/bookings/${id}`);
            setBookings((b) => b.filter((x) => x.id !== id));
            toast.success("Booking canceled.");
        } catch (e) {
            toast.error(formatApiErrorDetail(e.response?.data?.detail) || "Cancel failed");
        }
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-brand" /></div>;
    if (!user) return null;

    return (
        <>
            <section className="pt-24 pb-12 bg-surface">
                <div className="container-x">
                    <p className="text-overline mb-4">Member Dashboard</p>
                    <h1 className="font-heading text-5xl font-bold leading-[0.95] tracking-tighter uppercase">
                        Welcome back, <br /> <span className="text-brand">{user.name?.split(" ")[0] || "Athlete"}.</span>
                    </h1>
                </div>
            </section>

            <section className="pb-24 bg-[#080808]">
                <div className="container-x grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <aside className="lg:col-span-4 space-y-6">
                        <div className="bg-[#0B0B0B] border border-zinc-900 p-6" data-testid="profile-card">
                            <p className="text-overline mb-2">Account</p>
                            <p className="font-heading text-lg">{user.name}</p>
                            <p className="text-sm text-zinc-400">{user.email}</p>
                            <div className="mt-4 pt-4 border-t border-zinc-900">
                                <p className="text-overline mb-1">Tier</p>
                                <p className="font-heading text-2xl text-brand uppercase">{user.membership_tier || "Trial"}</p>
                            </div>
                            <Button onClick={() => navigate("/membership")} className="mt-4 w-full bg-brand hover:bg-brand-hover rounded-sm uppercase tracking-wider font-semibold" data-testid="upgrade-btn">
                                {user.membership_tier ? "Manage" : "Upgrade"}
                            </Button>
                        </div>

                        <div className="bg-[#0B0B0B] border border-zinc-900 p-6">
                            <Trophy size={20} className="text-brand mb-3" />
                            <p className="font-heading text-lg">{bookings.length} sessions booked</p>
                            <p className="text-sm text-zinc-400 mt-1">Keep the momentum.</p>
                        </div>
                    </aside>

                    <div className="lg:col-span-8 bg-[#0B0B0B] border border-zinc-900 p-6" data-testid="bookings-list">
                        <h2 className="font-heading text-2xl tracking-tight uppercase mb-6">My bookings</h2>
                        {bookings.length === 0 && (
                            <div className="text-center py-12 border border-dashed border-zinc-900">
                                <p className="text-zinc-400">No bookings yet.</p>
                                <Button onClick={() => navigate("/classes")} className="mt-4 bg-brand hover:bg-brand-hover rounded-sm" data-testid="browse-classes-btn">
                                    Browse classes
                                </Button>
                            </div>
                        )}
                        <div className="space-y-3">
                            {bookings.map((b) => (
                                <div key={b.id} className="flex items-center justify-between p-4 bg-[#0F0F0F] border border-zinc-900 hover:border-brand transition-colors" data-testid={`booking-${b.id}`}>
                                    <div>
                                        <p className="font-heading text-lg tracking-tight">{b.class_name}</p>
                                        <div className="flex items-center gap-4 mt-1 text-xs text-zinc-500">
                                            <span className="flex items-center gap-1.5"><Calendar size={12} />{b.schedule_day}</span>
                                            <span className="flex items-center gap-1.5"><Clock size={12} />{b.schedule_time}</span>
                                            <span className="uppercase tracking-[0.2em] text-brand">{b.status}</span>
                                        </div>
                                    </div>
                                    <button onClick={() => cancel(b.id)} className="text-zinc-500 hover:text-red-400 transition-colors p-2" aria-label="Cancel" data-testid={`cancel-${b.id}`}>
                                        <X size={16} />
                                    </button>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
