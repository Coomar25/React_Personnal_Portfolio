import React from 'react'
import './about.css'
import PORTRAIT from '../../assets/portrait-about.webp'
import { Link } from 'react-router-dom'

const About = () => {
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

                {/* The 3D scene draws the portrait over this space. The image shows only when it can't run. */}
                <div className="about__stage" data-stage="itachi" role="img" aria-label="Kumar Chaudhary's face half in shadow, in front of a turning red and black Mangekyo Sharingan">
                    <img src={PORTRAIT} alt="" />
                </div>
            </div>
        </section>
    )
}

export default About
