import React from 'react'
import './testimonials.css'
import AVTR1 from '../../assets/avatar1-small.webp'
import AVTR2 from '../../assets/avatar2-small.webp'

const data = [
    {
        avatar: AVTR2,
        name: 'Roshan Karki',
        position: 'Backend Developer',
        review: `
        I had the pleasure of working with Kumar Chaudhary, and I can confidently say that he is an exceptional backend developer. Kumar is a dedicated and enthusiastic professional with expertise in Django, Python, PHP Laravel framework, Laravel API, React JS and so on.

        Kumar's self-taught experience in backend development is impressive. One project that stands out is the Dairy Milk management system he developed in React JS and Laravel Api as Backend. It was well-designed, functional, and efficient.
        
        What sets Kumar apart is his professionalism and work ethic. He is a reliable team member who goes above and beyond to deliver results.
        
        I highly recommend Kumar to any organization in need of a talented backend developer. His skills, knowledge, and dedication make him an invaluable asset, and I have no doubt that he will continue to thrive in his career.
        `
    },
    {
        avatar: AVTR1,
        name: 'Kumar Chaudhary',
        position: 'Software Engineer',
        review: `
                    Hi, I am a software engineer consisting a handheld expreience in Backend
            Web Developement, API Engineer, App Development. With a strong foundation in web development
            and a focus on Django frameworks and Laravel framework, I am eager to apply my skills
            and contribute to the success of your organization so feel free to hire me. You Can Download CV if you wanted.Also, I am passionate about
            creating efficient and scalable backend solutions, and I am well-equipped to
            handle the challenges of developing robust web applications and building
            powerful APIs.

          `
    }

]

// Blank lines in a review start a new paragraph.
const paragraphs = (review) => review.trim().split(/\n\s*\n/);

const Testimonials = () => {
    return (
        <section id='testimonials'>
            <div className="container">
                <h2 className="page__title">Testimonials</h2>
                <p className="page__intro">Words from people I have worked with, and a few of my own.</p>

                <div className="testimonials__container">
                    {data.map(({ avatar, name, position, review }) => (
                        <figure key={name} className="testimonial">
                            <blockquote>
                                {paragraphs(review).map((text) => <p key={text}>{text}</p>)}
                            </blockquote>
                            <figcaption>
                                <img src={avatar} width="72" height="72" alt="" />
                                <span><strong>{name}</strong>{position}</span>
                            </figcaption>
                        </figure>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default Testimonials
