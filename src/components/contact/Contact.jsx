import React, { useState } from 'react';
import './contact.css';
import { MdAttachEmail } from 'react-icons/md';
import { BsMessenger } from 'react-icons/bs';
import { BsLinkedin } from 'react-icons/bs';
import { ImWhatsapp } from 'react-icons/im';
import Footer from '../footer/Footer';

const Contact = () => {
    const [sending, setSending] = useState(false);

    const sendEmail = async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        setSending(true);

        try {
            const response = await fetch('/api/contact', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(Object.fromEntries(new FormData(form))),
            });
            // A host without the Worker can answer with the site's own HTML page, so check the body too.
            const result = await response.json().catch(() => ({}));
            if (!result.ok) throw new Error(result.error || 'The message could not be sent.');

            form.reset();
            alert("Message has been sent successfully. Thank You For Contacting Me");
        } catch (error) {
            console.error(error);
            alert(`${error.message} You can also email me at kumarbhetwal25@gmail.com.`);
        } finally {
            setSending(false);
        }
    };

    return (
        <section id='contact'>
            <h5>Get in Touch</h5>
            <h2>Contact</h2>

            <div className="container contact__container">
                <div className="contact_options">
                    <article className="contact__option">
                        <MdAttachEmail className='contact__option-icon' />
                        <h4>Email</h4>
                        <h5>kumarbhetwal25@gmail.com</h5>
                        <a href="mailto:kumarbhetwal25@gmail.com" rel="noopener noreferrer" target='_blank'>Click Here to Mail</a>
                    </article>

                    <article className="contact__option">
                        <BsMessenger />
                        <h4>Messenger</h4>
                        <h5>Coo Mar</h5>
                        <a href="https://m.me/kumarbhetwal25/" rel="noopener noreferrer" target='_blank'>Message Me</a>
                    </article>

                    <article className="contact__option">
                        <BsLinkedin />
                        <h4>LinkedIn</h4>
                        <h5>Kumar Chaudhary</h5>
                        <a href="https://www.linkedin.com/in/kumar-chaudhary-504126244/" rel="noopener noreferrer" target='_blank'>Visit</a>
                    </article>

                    <article className="contact__option">
                        <ImWhatsapp />
                        <h4>WhatsApp</h4>
                        <h5>Kumar Chaudhary</h5>
                        <a href="https://api.whatsapp.com/send?phone=+9779867872978" rel="noopener noreferrer" target='_blank'>Get in touch</a>
                    </article>
                </div>

                <form onSubmit={sendEmail}>
                    <input type="text" name='from_name' placeholder='Your Full Name' required />
                    <input type="email" name='email' placeholder='Enter your Email Address' required />
                    <textarea name="message" id="message" cols="30" rows="10" placeholder='Enter Your Message' required></textarea>
                    <button type='submit' className='btn btn-primary' disabled={sending}>Submit</button>
                </form>
            </div>

            <Footer />
        </section>
    );
}

export default Contact;
