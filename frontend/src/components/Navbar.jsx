import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, Dumbbell, LogOut, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import AuthModal from "@/components/AuthModal";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";

const links = [
    { to: "/", label: "Home" },
    { to: "/classes", label: "Classes" },
    { to: "/membership", label: "Membership" },
    { to: "/trainers", label: "Trainers" },
    { to: "/blog", label: "Blog" },
    { to: "/contact", label: "Contact" },
];

export default function Navbar() {
    const [open, setOpen] = useState(false);
    const [authOpen, setAuthOpen] = useState(false);
    const [authMode, setAuthMode] = useState("login");
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const openAuth = (mode) => {
        setAuthMode(mode);
        setAuthOpen(true);
        setOpen(false);
    };

    return (
        <>
            <header className="sticky top-0 z-50 bg-black/70 backdrop-blur-xl border-b border-white/10" data-testid="site-navbar">
                <div className="container-x flex items-center justify-between h-16">
                    <Link to="/" className="flex items-center gap-2 group" data-testid="nav-logo">
                        <span className="w-8 h-8 flex items-center justify-center bg-brand text-white">
                            <Dumbbell size={18} strokeWidth={2.5} />
                        </span>
                        <span className="font-heading text-xl font-bold tracking-wider">
                            IRON<span className="text-brand">FORGE</span>
                        </span>
                    </Link>

                    <nav className="hidden lg:flex items-center gap-1">
                        {links.map((l) => (
                            <NavLink
                                key={l.to}
                                to={l.to}
                                end={l.to === "/"}
                                data-testid={`nav-link-${l.label.toLowerCase()}`}
                                className={({ isActive }) =>
                                    `px-4 py-2 text-sm font-medium uppercase tracking-wider transition-colors ${
                                        isActive ? "text-white" : "text-zinc-400 hover:text-white"
                                    }`
                                }
                            >
                                {l.label}
                            </NavLink>
                        ))}
                    </nav>

                    <div className="hidden lg:flex items-center gap-3">
                        {user ? (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="outline" className="border-zinc-700 bg-transparent hover:bg-zinc-900 rounded-sm" data-testid="user-menu-trigger">
                                        <User size={16} />
                                        {user.name?.split(" ")[0] || "Account"}
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="bg-[#121212] border-zinc-800 text-white">
                                    <DropdownMenuItem onSelect={() => navigate("/dashboard")} data-testid="menu-dashboard">
                                        Dashboard
                                    </DropdownMenuItem>
                                    <DropdownMenuItem onSelect={() => navigate("/membership")} data-testid="menu-membership">
                                        Membership
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator className="bg-zinc-800" />
                                    <DropdownMenuItem onSelect={logout} data-testid="menu-logout">
                                        <LogOut size={14} /> Logout
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        ) : (
                            <>
                                <button
                                    onClick={() => openAuth("login")}
                                    className="text-sm font-medium uppercase tracking-wider text-zinc-300 hover:text-white"
                                    data-testid="nav-login-btn"
                                >
                                    Login
                                </button>
                                <Button
                                    onClick={() => openAuth("register")}
                                    className="bg-brand hover:bg-brand-hover text-white rounded-sm uppercase tracking-wider font-semibold"
                                    data-testid="nav-join-btn"
                                >
                                    Join Now
                                </Button>
                            </>
                        )}
                    </div>

                    <button
                        className="lg:hidden text-white p-2"
                        onClick={() => setOpen(!open)}
                        aria-label="Toggle menu"
                        data-testid="mobile-menu-toggle"
                    >
                        {open ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                {open && (
                    <div className="lg:hidden border-t border-white/10 bg-black/95 backdrop-blur-xl" data-testid="mobile-menu">
                        <nav className="container-x py-6 flex flex-col gap-2">
                            {links.map((l, i) => (
                                <NavLink
                                    key={l.to}
                                    to={l.to}
                                    end={l.to === "/"}
                                    onClick={() => setOpen(false)}
                                    style={{ animationDelay: `${i * 60}ms` }}
                                    className={({ isActive }) =>
                                        `py-3 px-2 text-lg font-heading uppercase tracking-wider border-b border-zinc-800 animate-fade-up ${
                                            isActive ? "text-brand" : "text-zinc-200"
                                        }`
                                    }
                                    data-testid={`mobile-nav-${l.label.toLowerCase()}`}
                                >
                                    {l.label}
                                </NavLink>
                            ))}
                            <div className="flex gap-3 mt-4">
                                {user ? (
                                    <>
                                        <Button onClick={() => { setOpen(false); navigate("/dashboard"); }} className="flex-1 bg-brand hover:bg-brand-hover rounded-sm">
                                            Dashboard
                                        </Button>
                                        <Button onClick={() => { logout(); setOpen(false); }} variant="outline" className="border-zinc-700 rounded-sm">
                                            Logout
                                        </Button>
                                    </>
                                ) : (
                                    <>
                                        <Button onClick={() => openAuth("login")} variant="outline" className="flex-1 border-zinc-700 rounded-sm" data-testid="mobile-login-btn">
                                            Login
                                        </Button>
                                        <Button onClick={() => openAuth("register")} className="flex-1 bg-brand hover:bg-brand-hover rounded-sm" data-testid="mobile-join-btn">
                                            Join Now
                                        </Button>
                                    </>
                                )}
                            </div>
                        </nav>
                    </div>
                )}
            </header>
            <AuthModal open={authOpen} onOpenChange={setAuthOpen} initialMode={authMode} />
        </>
    );
}
