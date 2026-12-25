import React from 'react'

const words = ['Kumar', 'Chaudhary'];

// Each letter swings up in turn, then a wave runs through the name every few seconds.
const AnimatedName = () => {
    let index = 0;
    return (
        <h1 className="name" aria-label={words.join(' ')}>
            {words.map((word) => (
                <span className="name__word" key={word} aria-hidden="true">
                    {[...word].map((letter) => {
                        const i = index++;
                        return <span className="name__letter" key={i} style={{ '--i': i }}><span>{letter}</span></span>;
                    })}
                </span>
            ))}
        </h1>
    )
}

export default AnimatedName
