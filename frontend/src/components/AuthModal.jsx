import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";

export default function AuthModal({ open, onOpenChange, initialMode = "login" }) {
    const [mode, setMode] = useState(initialMode);
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const { login, register } = useAuth();

    useEffect(() => {
        if (open) {
            setMode(initialMode);
            setError("");
        }
    }, [open, initialMode]);

    const submit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);
        const res = mode === "login" ? await login(email, password) : await register(name, email, password);
        setLoading(false);
        if (res.ok) {
            toast.success(mode === "login" ? "Welcome back, athlete." : "Account forged. Let's go.");
            onOpenChange(false);
            setEmail(""); setPassword(""); setName("");
        } else {
            setError(res.error);
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="bg-[#0B0B0B] border-zinc-800 text-white max-w-md rounded-sm" data-testid="auth-modal">
                <DialogTitle className="font-heading text-2xl uppercase tracking-tight">
                    {mode === "login" ? "Enter The Forge" : "Join IronForge"}
                </DialogTitle>
                <DialogDescription className="text-zinc-400 text-sm">
                    {mode === "login"
                        ? "Sign in to manage bookings, track progress and access exclusive programming."
                        : "Create your account to book classes, claim a free pass and start training."}
                </DialogDescription>

                <form onSubmit={submit} className="space-y-4 mt-2" data-testid="auth-form">
                    {mode === "register" && (
                        <div>
                            <Label htmlFor="auth-name" className="text-xs uppercase tracking-wider text-zinc-400">Name</Label>
                            <Input
                                id="auth-name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                className="bg-[#141414] border-zinc-800 rounded-sm mt-1 text-white"
                                data-testid="auth-name-input"
                            />
                        </div>
                    )}
                    <div>
                        <Label htmlFor="auth-email" className="text-xs uppercase tracking-wider text-zinc-400">Email</Label>
                        <Input
                            id="auth-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="bg-[#141414] border-zinc-800 rounded-sm mt-1 text-white"
                            data-testid="auth-email-input"
                        />
                    </div>
                    <div>
                        <Label htmlFor="auth-pwd" className="text-xs uppercase tracking-wider text-zinc-400">Password</Label>
                        <Input
                            id="auth-pwd"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            minLength={6}
                            className="bg-[#141414] border-zinc-800 rounded-sm mt-1 text-white"
                            data-testid="auth-password-input"
                        />
                    </div>

                    {error && <p className="text-sm text-red-400" data-testid="auth-error">{error}</p>}

                    <Button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-brand hover:bg-brand-hover text-white rounded-sm uppercase tracking-wider font-semibold h-11"
                        data-testid="auth-submit-btn"
                    >
                        {loading && <Loader2 size={16} className="animate-spin mr-2" />}
                        {mode === "login" ? "Sign In" : "Create Account"}
                    </Button>
                </form>

                <button
                    type="button"
                    className="text-sm text-zinc-400 hover:text-brand mt-2 self-center"
                    onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }}
                    data-testid="auth-mode-toggle"
                >
                    {mode === "login" ? "New here? Create an account →" : "Already a member? Sign in →"}
                </button>
            </DialogContent>
        </Dialog>
    );
}
