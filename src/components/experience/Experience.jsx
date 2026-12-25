import React from 'react'
import './experience.css'
import { frontendSkills, backendSkills } from '../../data/site'

const groups = [
    { title: 'Frontend Development', skills: frontendSkills },
    { title: 'Backend Development', skills: backendSkills },
];

// The prayer flags on the first screen are drawn by the 3D scene.
// These lists carry the same skills as text.
const Experience = () => {
    return (
        <section id='experience'>
            <div className="container experience__sky">
                <h2 className="page__title">My Experience</h2>
                <p className="page__intro">What skills I have</p>
            </div>

            <div className="container experience__container">
                {groups.map(({ title, skills }) => (
                    <div key={title}>
                        <h3>{title}</h3>
                        <ul>
                            {skills.map((skill) => <li key={skill}>{skill}</li>)}
                        </ul>
                    </div>
                ))}
            </div>
        </section>
    )
}

export default Experience
