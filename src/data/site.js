// Shared by the navigation, the page titles, the footer and the 3D scene.
// `tone` picks the colour theme: red sky, pale day sky, night, or black.
export const pages = [
    { path: '/', label: 'Home', tone: 'red' },
    { path: '/about', label: 'About', tone: 'black' },
    { path: '/experience', label: 'Experience', tone: 'night' },
    { path: '/services', label: 'Quotes', tone: 'red' },
    { path: '/portfolio', label: 'Portfolio', tone: 'day' },
    { path: '/testimonials', label: 'Testimonials', tone: 'night' },
    { path: '/contact', label: 'Contact', tone: 'red' },
];

export const findPage = (pathname) =>
    pages.find(({ path }) => path === (pathname.replace(/\/+$/, '') || '/')) || pages[0];

export const frontendSkills = ['HTML', 'CSS', 'JavaScript', 'Bootstrap', 'Tailwind', 'React Js', 'Material UI'];
export const backendSkills = ['PHP', 'Laravel', 'C#', 'MySql', 'JAVA', 'Laravel API Server', 'Postman', 'Node Js'];
