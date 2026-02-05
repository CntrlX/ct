import { useEffect, useState, useRef } from 'preact/hooks';
import confetti from 'canvas-confetti';

export default function Countdown({ timer }) {
    const { type, endDate, durationMinutes, design = {}, _id } = timer;
    const [timeLeft, setTimeLeft] = useState(0);
    const containerRef = useRef(null);

    // Confetti Effect
    useEffect(() => {
        // Wait for render to get position
        setTimeout(() => {
            if (containerRef.current) {
                const rect = containerRef.current.getBoundingClientRect();
                // Calculate center relative to viewport (0 to 1)
                const x = (rect.left + rect.width / 2) / window.innerWidth;
                const y = (rect.top + rect.height / 2) / window.innerHeight;

                const end = Date.now() + 1000;
                const colors = ['#bb0000', '#ffffff'];

                (function frame() {
                    confetti({
                        particleCount: 5,
                        angle: 60,
                        spread: 55,
                        origin: { x, y },
                        colors: colors,
                        zIndex: 10000
                    });
                    confetti({
                        particleCount: 5,
                        angle: 120,
                        spread: 55,
                        origin: { x, y },
                        colors: colors,
                        zIndex: 10000
                    });

                    if (Date.now() < end) {
                        requestAnimationFrame(frame);
                    }
                }());
            }
        }, 500); // Slight delay for animation to settle
    }, []);

    useEffect(() => {
        let targetTime;

        if (type === 'FIXED') {
            targetTime = new Date(endDate).getTime();
        } else if (type === 'EVERGREEN') {
            const storageKey = `timer_${_id}_start`;
            let storedStart = localStorage.getItem(storageKey);

            if (!storedStart) {
                storedStart = Date.now().toString();
                localStorage.setItem(storageKey, storedStart);
            }

            targetTime = parseInt(storedStart) + (durationMinutes * 60 * 1000);

            if (Date.now() > targetTime) {
                storedStart = Date.now().toString();
                localStorage.setItem(storageKey, storedStart);
                targetTime = parseInt(storedStart) + (durationMinutes * 60 * 1000);
            }
        }

        const interval = setInterval(() => {
            const now = Date.now();
            const diff = targetTime - now;

            if (diff <= 0) {
                setTimeLeft(0);
                clearInterval(interval);
            } else {
                setTimeLeft(diff);
            }
        }, 1000);

        return () => clearInterval(interval);
    }, [timer]);

    if (timeLeft <= 0) return null;

    const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
    const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

    const style = {
        backgroundColor: design.backgroundColor || '#000000',
        color: design.textColor || '#ffffff',
        padding: '10px',
        textAlign: 'center',
        borderRadius: '4px',
        fontFamily: 'inherit',
        position: (design.position === 'top' || design.position === 'bottom') ? 'fixed' : 'relative',
        left: 0,
        width: '100%',
        zIndex: 9999,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        gap: '20px',
        // Animation styles
        animation: 'slideIn 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards',
        opacity: 0,
    };

    if (design.position === 'top') style.top = 0;
    if (design.position === 'bottom') style.bottom = 0;

    // Style adjustments for "Fully Black" bar look
    style.borderRadius = '0px';

    if (design.position === 'inline') {
        // Breakout of the container to be full width
        style.width = '100vw';
        style.marginLeft = 'calc(50% - 50vw)';
        style.boxSizing = 'border-box';
    }

    return (
        <>
            <style>{`
                @keyframes slideIn {
                    from { transform: translateY(-20px); opacity: 0; }
                    to { transform: translateY(0); opacity: 1; }
                }
            `}</style>
            <div style={style} ref={containerRef}>
                {design.heading && <span style={{ fontWeight: 'bold' }}>{design.heading}</span>}
                <div style={{ display: 'flex', gap: '5px' }}>
                    {type === 'FIXED' && days > 0 && <span>{days}d</span>}
                    <span>{hours.toString().padStart(2, '0')}h</span>
                    <span>{minutes.toString().padStart(2, '0')}m</span>
                    <span>{seconds.toString().padStart(2, '0')}s</span>
                </div>
            </div>
        </>
    );
}
