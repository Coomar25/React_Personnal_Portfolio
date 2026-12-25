import React from 'react'
import { BsLinkedin, BsInstagram, BsFacebook } from 'react-icons/bs'
import { FaGithub } from 'react-icons/fa'

const HeaderSocial = () => {
    return (
        <div className="header__socials">
            <a href="https://www.linkedin.com/in/kumar-chaudhary-504126244/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><BsLinkedin /></a>
            <a href="https://github.com/Coomar25" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><FaGithub /></a>
            <a href="https://www.instagram.com/coo_mar_25/" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><BsInstagram /></a>
            <a href="https://www.facebook.com/kumarbhetwal25/" target="_blank" rel="noopener noreferrer" aria-label="Facebook"><BsFacebook /></a>
        </div>
    )
}

export default HeaderSocial
