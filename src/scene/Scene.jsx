import React, { useEffect, useRef } from 'react'
import './scene.css'

// The 3D world behind every page. Three.js loads after the text is on screen.
// Without WebGL the CSS backdrop and a plain portrait stay in its place.
const Scene = ({ pathname }) => {
    const canvas = useRef(null);
    const scene = useRef(null);
    const current = useRef(pathname);
    current.current = pathname;

    useEffect(() => {
        let cancelled = false;
        const root = document.documentElement;
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        import('./createScene').then(({ default: createScene }) => {
            if (cancelled) return;
            scene.current = createScene(canvas.current, { still, onReady: () => { root.dataset.scene = 'on'; } });
            scene.current.setPage(current.current);
        }).catch(() => { if (!cancelled) root.dataset.scene = 'off'; });
        return () => {
            cancelled = true;
            if (scene.current) scene.current.dispose();
            scene.current = null;
        };
    }, []);

    useEffect(() => {
        if (scene.current) scene.current.setPage(pathname);
    }, [pathname]);

    // Quiet the backdrop once someone scrolls into the text. On About the
    // portrait is part of the page, so it stays clear.
    const quiet = pathname.replace(/\/+$/, '') !== '/about';
    const veil = useRef(null);
    useEffect(() => {
        const update = () => { veil.current.style.opacity = quiet ? Math.min(0.86, window.scrollY / 500) : 0; };
        update();
        window.addEventListener('scroll', update, { passive: true });
        return () => window.removeEventListener('scroll', update);
    }, [pathname, quiet]);

    return (
        <div className="scene" aria-hidden="true">
            <canvas ref={canvas} />
            <div className="scene__veil" ref={veil} />
        </div>
    )
}

export default Scene
