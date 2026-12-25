import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';

const valid = { from_name: 'Asha', email: 'asha@example.com', message: 'Hello Kumar' };

const submit = async (body, { env = {}, ...init } = {}) => {
    const sent = [];
    const response = await worker.fetch(
        new Request('https://kumarchaudhary.com.np/api/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: typeof body === 'string' ? body : JSON.stringify(body),
            ...init,
        }),
        {
            FROM_ADDRESS: 'contact@kumarchaudhary.com.np',
            TO_ADDRESS: 'owner@example.com',
            RATE_LIMITER: { limit: async () => ({ success: true }) },
            EMAIL: { send: async (mail) => { sent.push(mail); return { messageId: '1' }; } },
            ...env,
        },
    );
    return { status: response.status, body: await response.json(), sent };
};

test('emails a valid message with the visitor as reply-to', async () => {
    const { status, sent } = await submit(valid);
    assert.equal(status, 200);
    assert.equal(sent.length, 1);
    assert.equal(sent[0].to, 'owner@example.com');
    assert.equal(sent[0].replyTo, 'asha@example.com');
    assert.match(sent[0].text, /Hello Kumar/);
});

test('rejects missing, malformed and oversized input without sending', async () => {
    for (const body of [
        {}, null, '{not json',
        { ...valid, message: '   ' },
        { ...valid, email: 'nope' },
        { ...valid, email: 'a@b.com, c@d.com' },
        { ...valid, message: 'x'.repeat(5001) },
    ]) {
        const { status, sent } = await submit(body);
        assert.equal(status, 400);
        assert.equal(sent.length, 0);
    }
    assert.equal((await submit({ ...valid, message: 'x'.repeat(40000) })).status, 413);
});

test('keeps line breaks out of the subject', async () => {
    const { sent } = await submit({ ...valid, from_name: 'Asha\r\nBcc: x@example.com' });
    assert.doesNotMatch(sent[0].subject, /[\r\n]/);
});

test('refuses other methods, content types and too many messages', async () => {
    assert.equal((await submit(undefined, { method: 'GET', body: undefined })).status, 405);
    assert.equal((await submit(valid, { headers: { 'Content-Type': 'text/plain' } })).status, 415);
    const env = { RATE_LIMITER: { limit: async () => ({ success: false }) } };
    assert.equal((await submit(valid, { env })).status, 429);
});

test('reports a failed send', async () => {
    const env = { EMAIL: { send: async () => { throw new Error('down'); } } };
    assert.equal((await submit(valid, { env })).status, 502);
});

test('refuses a declared oversized body before reading it', async () => {
    const headers = { 'Content-Type': 'application/json', 'Content-Length': '40000' };
    const { status, sent } = await submit(valid, { headers });
    assert.equal(status, 413);
    assert.equal(sent.length, 0);
});
