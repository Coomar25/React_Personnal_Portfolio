const LIMITS = { from_name: 100, email: 254, message: 5000 };
const MAX_BODY_BYTES = 32 * 1024;
const EMAIL_PATTERN = /^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/;

const reply = (status, body, headers) => Response.json(body, { status, headers });

// Returns { fields } when the submission is usable, or { error } to show the visitor.
export const validate = (data) => {
    const fields = {};
    for (const [name, max] of Object.entries(LIMITS)) {
        const value = typeof data?.[name] === 'string' ? data[name].trim() : '';
        if (!value) return { error: 'Please fill in your name, email and message.' };
        if (value.length > max) return { error: `Please keep it under ${max} characters: ${name === 'from_name' ? 'name' : name}.` };
        fields[name] = value;
    }
    // The name goes into the subject line, so it must stay on one line.
    fields.from_name = fields.from_name.replace(/[\u0000-\u001f\u007f]+/g, ' ');
    if (!EMAIL_PATTERN.test(fields.email)) return { error: 'Please enter a valid email address.' };
    return { fields };
};

const handler = {
    async fetch(request, env) {
        if (new URL(request.url).pathname !== '/api/contact') return reply(404, { error: 'Not found.' });
        if (request.method !== 'POST') return reply(405, { error: 'Method not allowed.' }, { Allow: 'POST' });
        // Browsers only send JSON across sites after a CORS check, which this Worker never grants.
        if (!request.headers.get('Content-Type')?.startsWith('application/json')) {
            return reply(415, { error: 'Send the message as JSON.' });
        }

        // Turn away large uploads before reading them. The check below covers requests without a length.
        if (Number(request.headers.get('Content-Length')) > MAX_BODY_BYTES) {
            return reply(413, { error: 'That message is too long.' });
        }

        const visitor = request.headers.get('CF-Connecting-IP') ?? 'unknown';
        const { success } = await env.RATE_LIMITER.limit({ key: visitor });
        if (!success) return reply(429, { error: 'Too many messages. Please try again in a minute.' });

        let data;
        try {
            const body = await request.text();
            if (body.length > MAX_BODY_BYTES) return reply(413, { error: 'That message is too long.' });
            data = JSON.parse(body);
        } catch {
            return reply(400, { error: 'The message could not be read.' });
        }

        const { fields, error } = validate(data);
        if (error) return reply(400, { error });

        try {
            await env.EMAIL.send({
                from: { email: env.FROM_ADDRESS, name: 'Portfolio contact form' },
                to: env.TO_ADDRESS,
                replyTo: fields.email,
                subject: `Portfolio message from ${fields.from_name}`,
                text: `Name: ${fields.from_name}\nEmail: ${fields.email}\n\n${fields.message}`,
            });
        } catch (err) {
            console.error('Email send failed', err.code, err.message);
            return reply(502, { error: 'The message could not be sent.' });
        }
        return reply(200, { ok: true });
    },
};

export default handler;
