import React, { useRef } from 'react'
import './about.css'
import SHADES from '../../assets/portrait-shades.webp'
import BENCH from '../../assets/portrait-about.webp'
import { Link } from 'react-router-dom'

const About = () => {
    const photo = useRef(null);

    const tilt = (e) => {
        if (e.pointerType !== 'mouse') return;
        const box = e.currentTarget.getBoundingClientRect();
        photo.current.style.setProperty('--ry', `${((e.clientX - box.left) / box.width - 0.5) * 16}deg`);
        photo.current.style.setProperty('--rx', `${(0.5 - (e.clientY - box.top) / box.height) * 12}deg`);
    };
    const settle = () => {
        photo.current.style.removeProperty('--ry');
        photo.current.style.removeProperty('--rx');
    };

    return (
        <section id='about'>
            <div className="container about__container">
                <div className="about__content">
                    <h2 className="page__title">About Me</h2>
                    <p className="about__quote">"True Change cannot be made if it is bound by laws and limitations, predictions and imagination."</p>

                    <dl className="about__facts">
                        <div>
                            <dt>Field</dt>
                            <dd>Software Engineer</dd>
                        </div>
                        <div>
                            <dt>Experience</dt>
                            <dd><Link to="/experience">See my skills</Link></dd>
                        </div>
                        <div>
                            <dt>Projects</dt>
                            <dd><a href="https://github.com/Coomar25">Visit GitHub</a></dd>
                        </div>
                    </dl>

                    <h3>An Illusion</h3>
                    <p>"Knowledge and awareness are vague, and perhaps better called illusions. Everyone lives within their own subjective interpretation."</p>
                    <Link to='/experience' className='btn btn-primary'>Learn More</Link>
                </div>

                <div className="about__photo" onPointerMove={tilt} onPointerLeave={settle}>
                    <div className="about__stack" ref={photo}>
                        <img className="about__shades" src={SHADES} width="1023" height="1420" alt="Kumar Chaudhary in round sunglasses, looking down" />
                        <img className="about__bench" src={BENCH} width="1032" height="1200" alt="Kumar Chaudhary sitting on a green bench in front of a field" />
                    </div>
                </div>
            </div>
        </section>
    )
}

export default About
