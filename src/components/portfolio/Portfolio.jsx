import React, { useEffect, useState } from 'react'
import './portfolio.css'
import axios from 'axios';

const GITHUB = 'https://github.com/Coomar25';

const formatDate = (iso) => new Date(iso).toLocaleDateString('en', { month: 'short', year: 'numeric' });

// The homepage field is free text on GitHub, so only link real web addresses.
const isWebAddress = (url) => /^https?:\/\//i.test(url || '');

// Kept between visits, so scrolling back to this page finds it at full height.
let loadedRepos = null;

function Portfolio() {
    const [repos, setRepos] = useState(loadedRepos || []);
    const [status, setStatus] = useState(loadedRepos ? 'ready' : 'loading');

    useEffect(() => {
        if (loadedRepos) return undefined;
        const request = new AbortController();
        axios.get('https://api.github.com/users/Coomar25/repos?sort=pushed&per_page=100', { signal: request.signal })
            .then(({ data }) => {
                loadedRepos = data;
                setRepos(data);
                setStatus('ready');
            })
            .catch((error) => {
                if (!axios.isCancel(error)) setStatus('failed');
            });
        return () => request.abort();
    }, []);

    return (
        <section id='portfolio'>
            <div className="container">
                <h2 className="page__title">Portfolio</h2>
                <p className="page__intro">My recent work, loaded live from GitHub.</p>

                <div aria-live="polite">
                    {status === 'loading' && <p className="portfolio__status">Loading repositories…</p>}
                    {status === 'failed' && (
                        <p className="portfolio__status">
                            GitHub didn't answer just now. <a href={GITHUB}>See the projects on GitHub</a>
                        </p>
                    )}
                </div>

                <ul className="portfolio__container">
                    {repos.map(({ id, name, description, html_url, homepage, language, pushed_at }) => (
                        <li key={id} className="portfolio__item">
                            <h3>{name.replace(/[_-]+/g, ' ')}</h3>
                            {description && <p>{description}</p>}
                            <p className="portfolio__meta">{[language, `Updated ${formatDate(pushed_at)}`].filter(Boolean).join(', ')}</p>
                            <div className="portfolio__links">
                                <a href={html_url} aria-label={`Visit repo: ${name}`}>Visit Repo</a>
                                {isWebAddress(homepage) && <a href={homepage} aria-label={`Live demo: ${name}`}>Live Demo</a>}
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    )
}

export default Portfolio
