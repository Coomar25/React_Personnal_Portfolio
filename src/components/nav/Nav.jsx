import React, { useEffect, useState } from 'react'
import './nav.css'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { pages } from '../../data/site'

function Nav() {
    const [open, setOpen] = useState(false);
    const { pathname } = useLocation();

    useEffect(() => setOpen(false), [pathname]);

    useEffect(() => {
        if (!open) return undefined;
        const onKey = (e) => { if (e.key === 'Escape') setOpen(false); };
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKey);
        return () => {
            document.body.style.overflow = '';
            window.removeEventListener('keydown', onKey);
        };
    }, [open]);

    return (
        <nav className={open ? 'nav nav--open' : 'nav'} aria-label="Main">
            <Link to="/" className="nav__logo">Coo_Mar</Link>
            <button type="button" className="nav__toggle" aria-expanded={open} aria-controls="nav-links" onClick={() => setOpen(!open)}>
                {open ? 'Close' : 'Menu'}
            </button>
            <ul className="nav__links" id="nav-links">
                {pages.map(({ path, label }) => (
                    <li key={path}><NavLink to={path} end onClick={() => setOpen(false)}>{label}</NavLink></li>
                ))}
            </ul>
        </nav>
    )
}

export default Nav
