import React from 'react'
import CV from '../../assets/KumarChaudharyJune_LastWeek2024.pdf'
import { Link } from 'react-router-dom'


const CTA = () => {
    return (
        <div className="cta">
            <Link to='/contact' className='btn btn-primary'>Let's Talk</Link>
            <a href={CV} download className='btn'>Download CV</a>
        </div>
    )
}

export default CTA
