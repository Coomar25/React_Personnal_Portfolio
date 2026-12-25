import React from 'react';
import './footer.css';
import { BsFacebook, BsInstagram, BsLinkedin } from 'react-icons/bs';
import { Link, useLocation } from 'react-router-dom';
import { pages } from '../../data/site';
import { neighbour } from '../scrollPages';

function Footer() {
    const next = neighbour(useLocation().pathname, 1);

    return (
        <footer className='footer'>
            <div className="container footer__container">
                <Link to="/" className='footer__logo'>Coo_Mar</Link>

                <ul className="permalinks">
                    {pages.map(({ path, label }) => <li key={path}><Link to={path}>{label}</Link></li>)}
                </ul>

                <div className="footer__social">
                    <a href="https://www.facebook.com/kumarbhetwal25/" rel="noopener noreferrer" target="_blank" aria-label="Facebook"><BsFacebook /></a>
                    <a href="https://www.instagram.com/coo_mar_25/" rel="noopener noreferrer" target="_blank" aria-label="Instagram"><BsInstagram /></a>
                    <a href="https://www.linkedin.com/in/kumar-chaudhary-504126244/" rel="noopener noreferrer" target="_blank" aria-label="LinkedIn"><BsLinkedin /></a>
                </div>

                <small className="footer__copyright">&copy; Coo_Mar. All rights reserved.</small>
                {next && <Link to={next.path} className="footer__next">Keep scrolling for {next.label}</Link>}
            </div>
        </footer>
    );
}

export default Footer;
