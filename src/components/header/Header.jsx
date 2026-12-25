import React from 'react'
import './header.css'
import CTA from './CTA'
import HeaderSocial from './HeaderSocial'
import portrait from '../../assets/portrait-cutout.webp'

const Header = () => {
    return (
        <header id='home' className="hero">
            <div className="container hero__content">
                <p className="hero__hello">Hello I'm</p>
                <h1>Kumar <br />Chaudhary</h1>
                <p className="hero__role">Web Developer</p>
                <CTA />
                <HeaderSocial />
            </div>
            {/* Shown only when the 3D scene can't run */}
            <img className="hero__fallback" src={portrait} alt="" />
        </header>
    )
}

export default Header
