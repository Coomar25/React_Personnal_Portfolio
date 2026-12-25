// Used only by `npm start`: forwards the contact form to the Worker running locally.
const { createProxyMiddleware } = require('http-proxy-middleware');

module.exports = (app) => {
    app.use('/api/contact', createProxyMiddleware({ target: 'http://localhost:8787' }));
};
