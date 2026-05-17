import { useEffect, useState } from "react";
import { api, formatApiErrorDetail } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Flame, Loader2 } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import Classes from "@/components/sections/Classes";

function IntensityDots({ level }) {
    return (
        <div className="flex gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
                <Flame key={i} size={10} className={i < level ? "text-brand fill-brand" : "text-zinc-800"} />
            ))}
        </div>
    );
}

export default function ClassesPage() {
    const [schedule, setSchedule] = useState([]);
    const [selectedSlot, setSelectedSlot] = useState(null);
    const [booking, setBooking] = useState(false);
    const { user } = useAuth();

    useEffect(() => {
        api.get("/schedule").then(({ data }) => setSchedule(data)).catch(() => {});
    }, []);

    const book = async () => {
        if (!user) {
            toast.error("Please sign in to book a class.");
            return;
        }
        setBooking(true);
        try {
            await api.post("/bookings", {
                class_id: selectedSlot.class.id,
                schedule_day: selectedSlot.day,
                schedule_time: selectedSlot.time,
            });
            toast.success(`Booked: ${selectedSlot.class.name} on ${selectedSlot.day} at ${selectedSlot.time}`);
            setSelectedSlot(null);
        } catch (e) {
            toast.error(formatApiErrorDetail(e.response?.data?.detail) || "Booking failed");
        } finally {
            setBooking(false);
        }
    };

    return (
        <>
            <section className="pt-24 pb-12 bg-surface">
                <div className="container-x">
                    <p className="text-overline mb-4">Weekly Schedule</p>
                    <h1 className="font-heading text-5xl sm:text-6xl font-bold leading-[0.95] tracking-tighter uppercase">
                        Find Your <br /> Next Session.
                    </h1>
                    <p className="mt-6 max-w-xl text-zinc-400">
                        Six modalities, 96 sessions a week, 5 AM to 10 PM. Tap any slot to book — instant confirmation.
                    </p>
                </div>
            </section>

            <section className="py-16 bg-[#080808]">
                <div className="container-x">
                    <div className="overflow-x-auto" data-testid="schedule-grid">
                        <div className="grid grid-cols-7 gap-3 min-w-[900px]">
                            {schedule.map((day) => (
                                <div key={day.day} className="bg-[#0B0B0B] border border-zinc-900 p-4">
                                    <h3 className="text-xs font-bold tracking-[0.25em] uppercase text-brand pb-3 border-b border-zinc-900">
                                        {day.day}
                                    </h3>
                                    <div className="mt-3 space-y-2">
                                        {day.slots.map((s, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => setSelectedSlot({ ...s, day: day.day })}
                                                className="w-full text-left p-3 bg-[#0F0F0F] hover:bg-[#161616] border border-zinc-900 hover:border-brand transition-all group"
                                                data-testid={`slot-${day.day.toLowerCase()}-${s.time}`}
                                            >
                                                <p className="font-heading text-base tracking-tight">{s.time}</p>
                                                <p className="text-xs text-zinc-400 mt-1 line-clamp-1">{s.class.name}</p>
                                                <div className="mt-2 flex items-center justify-between">
                                                    <span className="text-[9px] uppercase tracking-[0.2em] text-zinc-500">{s.class.category}</span>
                                                    <IntensityDots level={s.class.intensity} />
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            <Classes heading={true} />

            <Dialog open={!!selectedSlot} onOpenChange={() => setSelectedSlot(null)}>
                <DialogContent className="bg-[#0B0B0B] border-zinc-800 text-white max-w-md rounded-sm" data-testid="booking-dialog">
                    {selectedSlot && (
                        <>
                            <DialogTitle className="font-heading text-2xl uppercase tracking-tight">{selectedSlot.class.name}</DialogTitle>
                            <DialogDescription className="text-zinc-400 text-sm">
                                {selectedSlot.day} · {selectedSlot.time} · {selectedSlot.class.duration} min · with {selectedSlot.class.trainer}
                            </DialogDescription>
                            <img src={selectedSlot.class.image} alt="" className="w-full h-40 object-cover mt-2" />
                            <p className="text-sm text-zinc-300 leading-relaxed">{selectedSlot.class.description}</p>
                            <div className="text-xs text-zinc-500">~{selectedSlot.class.calories} kcal burned</div>
                            <Button
                                onClick={book}
                                disabled={booking}
                                className="w-full bg-brand hover:bg-brand-hover text-white rounded-sm uppercase tracking-wider font-semibold h-11 mt-2"
                                data-testid="confirm-booking-btn"
                            >
                                {booking && <Loader2 size={16} className="animate-spin mr-2" />}
                                {user ? "Confirm Booking" : "Sign in to Book"}
                            </Button>
                        </>
                    )}
                </DialogContent>
            </Dialog>
        </>
    );
}
