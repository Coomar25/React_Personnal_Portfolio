import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { findPage, pages } from '../data/site';

const WHEEL_DISTANCE = 90;  // pixels of extra scrolling that turn the page
const SWIPE_DISTANCE = 70;
const GESTURE_GAP = 120;    // ms without a wheel event that end a gesture
const FORGET_AFTER = 800;
const LOCK_TIME = 1100;     // let the camera move before the next turn

export const neighbour = (pathname, step) => pages[pages.indexOf(findPage(pathname)) + step];

const canGo = (step) => {
    const { scrollHeight } = document.documentElement;
    return step > 0 ? window.scrollY + window.innerHeight >= scrollHeight - 2 : window.scrollY <= 1;
};

// Never take over from a form field, an open menu or a zoomed-in page.
const isBusy = (target) =>
    document.body.style.overflow === 'hidden'
    || Boolean(target.closest && target.closest('input, textarea, select'))
    || (window.visualViewport && window.visualViewport.scale > 1.05);

// Scrolling on past the end of a page opens the next one, and scrolling up past
// the top goes back. A gesture only counts if it starts at the edge, so the
// momentum of a long scroll stops at the end of the page.
export function useScrollPages() {
    const navigate = useNavigate();
    const { pathname } = useLocation();

    useEffect(() => {
        const openedAt = performance.now();
        let lastWheel = openedAt; // a scroll still running from the last page is not a new gesture
        let startedAtEdge = false;
        let distance = 0;
        let touch = null;

        const turn = (step) => {
            const page = neighbour(pathname, step);
            if (!page || performance.now() - openedAt < LOCK_TIME) return false;
            navigate(page.path, { state: { arriveAt: step > 0 ? 'top' : 'end' } });
            return true;
        };

        const onWheel = (e) => {
            if (e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY) || isBusy(e.target)) return;
            const step = Math.sign(e.deltaY);
            const now = performance.now();
            const gap = now - lastWheel;
            lastWheel = now;
            if (gap > GESTURE_GAP) startedAtEdge = canGo(step);
            if (gap > FORGET_AFTER || Math.sign(distance) !== step) distance = 0;
            if (!startedAtEdge || !canGo(step)) { distance = 0; return; }
            const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? window.innerHeight : 1;
            distance += e.deltaY * unit;
            if (Math.abs(distance) >= WHEEL_DISTANCE && turn(step)) startedAtEdge = false;
        };

        const onTouchStart = (e) => {
            touch = e.touches.length === 1 && !isBusy(e.target)
                ? { x: e.touches[0].clientX, y: e.touches[0].clientY, end: canGo(1), top: canGo(-1) }
                : null;
        };
        const onTouchEnd = (e) => {
            if (!touch) return;
            const dx = e.changedTouches[0].clientX - touch.x;
            const dy = e.changedTouches[0].clientY - touch.y;
            const { end, top } = touch;
            touch = null;
            if (Math.abs(dy) < SWIPE_DISTANCE || Math.abs(dy) < Math.abs(dx) * 1.5) return;
            if (dy < 0 && end && canGo(1)) turn(1);
            if (dy > 0 && top && canGo(-1)) turn(-1);
        };

        const onKeyDown = (e) => {
            if (e.repeat || e.altKey || e.ctrlKey || e.metaKey || isBusy(e.target)) return;
            const step = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 }[e.key];
            if (step && canGo(step)) turn(step);
        };

        window.addEventListener('wheel', onWheel, { passive: true });
        window.addEventListener('touchstart', onTouchStart, { passive: true });
        window.addEventListener('touchend', onTouchEnd, { passive: true });
        window.addEventListener('keydown', onKeyDown);
        return () => {
            window.removeEventListener('wheel', onWheel);
            window.removeEventListener('touchstart', onTouchStart);
            window.removeEventListener('touchend', onTouchEnd);
            window.removeEventListener('keydown', onKeyDown);
        };
    }, [pathname, navigate]);
}
