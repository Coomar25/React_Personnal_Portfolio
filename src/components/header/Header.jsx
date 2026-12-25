import React from 'react'
import './header.css'
import CTA from './CTA'
import HeaderSocial from './HeaderSocial'
import AnimatedName from './AnimatedName'
import { Link } from 'react-router-dom'
import portrait from '../../assets/portrait-suit.webp'

const Header = () => {
    return (
        <header id='home' className="hero">
            <div className="container hero__content">
                <p className="hero__hello">Hello I'm</p>
                <AnimatedName />
                <p className="hero__role">Web Developer</p>
                <CTA />
                <HeaderSocial />
            </div>
            <Link to="/about" className="hero__next">Scroll to About</Link>
            {/* Shown only when the 3D scene can't run */}
            <img className="hero__fallback" src={portrait} alt="" />
        </header>
    )
}

export default Header
