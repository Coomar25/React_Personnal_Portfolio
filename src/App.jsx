import React, { useEffect, useLayoutEffect } from 'react'
import Header from './components/header/Header'
import Nav from './components/nav/Nav'
import About from './components/about/About'
import Experience from './components/experience/Experience'
import Services from './components/services/Services'
import Portfolio from './components/portfolio/Portfolio'
import Testimonials from './components/testimonials/Testimonials'
import Contact from './components/contact/Contact'
import Footer from './components/footer/Footer'
import Scene from './scene/Scene'
import { useScrollPages } from './components/scrollPages'
import { findPage } from './data/site'

import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom'

const Site = () => {
    const { pathname, state } = useLocation();
    const page = findPage(pathname);
    // Scrolling back up into a page starts at its end.
    const arriveAtEnd = Boolean(state && state.arriveAt === 'end');
    useScrollPages();

    useLayoutEffect(() => {
        document.documentElement.dataset.tone = page.tone;
        window.scrollTo({ top: arriveAtEnd ? document.documentElement.scrollHeight : 0, behavior: 'instant' });
    }, [page, arriveAtEnd]);

    useEffect(() => {
        document.title = page.path === '/' ? 'Kumar Chaudhary, web developer' : `${page.label} | Kumar Chaudhary`;
    }, [page]);

    // Home fills one screen, and Contact brings its own footer.
    const showFooter = page.path !== '/' && page.path !== '/contact';

    return (
        <>
            <Scene pathname={pathname} />
            <Nav />
            <main key={page.path} className="page">
                <Routes>
                    <Route path='/' element={<Header />} />
                    <Route path='/about' element={<About />} />
                    <Route path='/experience' element={<Experience />} />
                    <Route path='/services' element={<Services />} />
                    <Route path='/portfolio' element={<Portfolio />} />
                    <Route path='/testimonials' element={<Testimonials />} />
                    <Route path='/contact' element={<Contact />} />
                </Routes>
            </main>
            {showFooter && <Footer />}
        </>
    )
}

const App = () => (
    <Router>
        <Site />
    </Router>
)

export default App
