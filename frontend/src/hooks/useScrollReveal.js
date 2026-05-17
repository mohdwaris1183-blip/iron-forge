import { useEffect, useRef } from "react";

// Adds .is-visible to elements with .scroll-reveal once they enter viewport.
export default function useScrollReveal() {
    const rootRef = useRef(null);
    useEffect(() => {
        const root = rootRef.current || document;
        const targets = root.querySelectorAll(".scroll-reveal");
        const io = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add("is-visible");
                        io.unobserve(entry.target);
                    }
                });
            },
            { threshold: 0.12 }
        );
        targets.forEach((t) => io.observe(t));
        return () => io.disconnect();
    }, []);
    return rootRef;
}
