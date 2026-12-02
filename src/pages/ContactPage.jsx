import { useState } from 'react';

const emptyForm = { name: '', email: '', message: '' };

// Contact form. Nothing is sent to a server: on submit we just show a
// confirmation message and clear the form.
export default function ContactPage() {
  const [form, setForm] = useState(emptyForm);
  const [submittedName, setSubmittedName] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSubmittedName(form.name.trim());
    setForm(emptyForm);
  };

  return (
    <section className="simple-page">
      <span className="section-kicker">CONTACT</span>
      <h1>Get in touch.</h1>
      <p>Have a story idea, question, or feedback? We'd love to hear from you.</p>

      {submittedName && (
        <div className="success-message" role="status">
          Thanks, {submittedName}! Your message has been received. (This demo form isn't
          connected to a server, so nothing was actually sent.)
          <button type="button" onClick={() => setSubmittedName('')}>
            Send another
          </button>
        </div>
      )}

      {!submittedName && (
        <form className="contact-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <div className="field">
              <label htmlFor="contact-name">Name</label>
              <input
                id="contact-name"
                name="name"
                type="text"
                value={form.name}
                onChange={handleChange}
                placeholder="Jane Doe"
                autoComplete="name"
                required
              />
            </div>
            <div className="field">
              <label htmlFor="contact-email">Email</label>
              <input
                id="contact-email"
                name="email"
                type="email"
                value={form.email}
                onChange={handleChange}
                placeholder="jane@example.com"
                autoComplete="email"
                required
              />
            </div>
          </div>
          <div className="field">
            <label htmlFor="contact-message">Message</label>
            <textarea
              id="contact-message"
              name="message"
              value={form.message}
              onChange={handleChange}
              placeholder="What's on your mind?"
              rows={6}
              required
            />
          </div>
          <button className="primary-btn" type="submit">
            Send message ↗
          </button>
        </form>
      )}
    </section>
  );
}
