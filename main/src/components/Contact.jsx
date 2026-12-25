import React, { useState, useContext } from 'react';
import { ThemeContext } from '../context/ThemeContext';
import { PortfolioContext } from '../context/PortfolioContext';
import { getBackendUrl } from './ChatbotPage';

const Contact = () => {
  const { theme } = useContext(ThemeContext);
  const { portfolio } = useContext(PortfolioContext);
  const header = portfolio.header || {};
  const socials = header.socials || {};

  const headingColor = theme === 'dark' ? 'text-[#e8e6e1]'  : 'text-gray-800';
  const divider      = theme === 'dark' ? 'border-[#2a2a28]' : 'border-gray-200';
  const bodyColor    = theme === 'dark' ? 'text-[#857f72]'  : 'text-gray-600';
  const labelColor   = theme === 'dark' ? 'text-[#857f72]'  : 'text-gray-400';
  const inputBg      = theme === 'dark'
    ? 'bg-[#242420] border-[#2a2a28] text-[#e8e6e1] placeholder-[#857f72] focus:border-orange-500/60'
    : 'bg-gray-50 border-gray-200 text-gray-800 placeholder-gray-400 focus:border-blue-400';
  const btnBg        = theme === 'dark'
    ? 'bg-orange-500 hover:bg-orange-600 text-white'
    : 'bg-[#179cf0] hover:bg-[#0f7fd4] text-white';
  const linkColor    = theme === 'dark' ? 'text-[#5b9bd5] hover:text-[#179cf0]' : 'text-[#179cf0] hover:text-[#0f7fd4]';

  const [formData, setFormData] = useState({ name: '', email: '', message: '', website: '' });
  const [status, setStatus] = useState({ type: '', text: '' });
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus({ type: 'pending', text: 'Sending...' });
    try {
      const response = await fetch(`${getBackendUrl()}/api/contact`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.detail || `Failed to send (${response.status})`);
      }
      setStatus({ type: 'success', text: "Sent! I'll get back to you soon." });
      setFormData({ name: '', email: '', message: '', website: '' });
    } catch (err) {
      setStatus({ type: 'error', text: err.message || 'Failed to send. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const email = header.email || 'ayushkumar47834@gmail.com';
  const linkedin = socials.linkedin || 'https://www.linkedin.com/in/ayushhhhhh/';
  const github = socials.github || 'https://github.com/ayush1k';

  const linkedinDisplay = linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com/, '').replace(/\/$/, '') || '/in/ayushhhhhh';
  const githubDisplay = github.replace(/^https?:\/\/(www\.)?github\.com\//, '').replace(/\/$/, '') || 'ayush1k';

  return (
    <section id="contact" className="scroll-mt-20 space-y-3">
      <h2 className={`text-base font-semibold border-b-2 border-dashed pb-2 ${headingColor} ${divider}`}>
        Contact
      </h2>

      {/* Quick links */}
      <div className="space-y-1.5">
        {[
          { label: 'Email', value: email, href: `mailto:${email}` },
          { label: 'LinkedIn', value: linkedinDisplay, href: linkedin },
          { label: 'GitHub', value: githubDisplay, href: github },
        ].map(({ label, value, href }) => (
          <div key={label} className="flex items-center gap-2">
            <span className={`text-[10px] font-semibold uppercase tracking-widest w-14 shrink-0 ${labelColor}`}>
              {label}
            </span>
            <a href={href} target="_blank" rel="noopener noreferrer"
              className={`text-xs transition-colors truncate ${linkColor}`}>
              {value}
            </a>
          </div>
        ))}
      </div>

      {/* Compact form */}
      <form onSubmit={handleSubmit} className="space-y-2 pt-1">
        {/* Honeypot anti-spam field */}
        <input
          type="text"
          name="website"
          value={formData.website}
          onChange={handleChange}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        <div>
          <label htmlFor="contact-name" className={`block text-[10px] font-semibold uppercase tracking-widest mb-1 ${labelColor}`}>Name</label>
          <input
            type="text" id="contact-name" name="name" required maxLength={120}
            value={formData.name} onChange={handleChange} placeholder="Your name"
            className={`w-full px-3 py-2 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-blue-400 transition-colors ${inputBg}`}
          />
        </div>
        <div>
          <label htmlFor="contact-email" className={`block text-[10px] font-semibold uppercase tracking-widest mb-1 ${labelColor}`}>Email</label>
          <input
            type="email" id="contact-email" name="email" required maxLength={200}
            value={formData.email} onChange={handleChange} placeholder="your@email.com"
            className={`w-full px-3 py-2 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-blue-400 transition-colors ${inputBg}`}
          />
        </div>
        <div>
          <label htmlFor="contact-message" className={`block text-[10px] font-semibold uppercase tracking-widest mb-1 ${labelColor}`}>Message</label>
          <textarea
            id="contact-message" name="message" rows="4" required maxLength={5000}
            value={formData.message} onChange={handleChange} placeholder="Tell me more..."
            className={`w-full px-3 py-2 rounded-lg border text-xs focus:outline-none focus:ring-1 focus:ring-blue-400 transition-colors resize-none ${inputBg}`}
          />
        </div>
        <button
          type="submit"
          disabled={submitting}
          className={`w-full py-2 px-4 rounded-lg text-xs font-semibold transition-all duration-200 active:scale-[0.98] disabled:opacity-60 cursor-pointer ${btnBg}`}
        >
          {submitting ? 'Sending...' : 'Send Message'}
        </button>
        {status.text && (
          <p className={`text-xs text-center ${
            status.type === 'success' ? 'text-emerald-500'
              : status.type === 'pending' ? bodyColor
              : 'text-red-500'
          }`}>{status.text}</p>
        )}
      </form>
    </section>
  );
};

export default Contact;
