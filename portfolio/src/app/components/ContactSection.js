"use client";
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { toast } from 'react-toastify';
import { useTheme } from './ThemeContext';
import EmailCopyButton from './EmailCopyButton';

const fadeInUp = {
  hidden: { opacity: 0, y: 60 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
  }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1
    }
  }
};

const ContactSection = ({ sectionRef }) => {
  const { darkMode, currentTheme } = useTheme();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    website: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.name || !formData.email || !formData.message) {
      toast.error("Please fill in all fields");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      toast.error("Please enter a valid email address");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        toast.success("Message sent successfully! I'll get back to you soon.");
        setFormData({
          name: '',
          email: '',
          message: '',
    website: ''
        });
      } else {
        if (response.status === 429 || response.status === 400) {
          const data = await response.json().catch(() => ({}));
          toast.error(data.error || "Please check your submission.");
          return;
        }
        throw new Error("API endpoint not available");
      }
    } catch (error) {
      console.warn("API failed, using mailto fallback:", error);

      const subject = encodeURIComponent(`Portfolio Contact from ${formData.name}`);
      const body = encodeURIComponent(
        `Name: ${formData.name}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}`
      );
      const mailtoUrl = `mailto:aliqyaan12@gmail.com?subject=${subject}&body=${body}`;

      try {
        window.location.href = mailtoUrl;
        toast.success("Opening email app with your message!");

        setTimeout(() => {
          setFormData({
            name: '',
            email: '',
            message: '',
    website: ''
          });
        }, 1000);
      } catch (mailtoError) {
        const messageText = `Name: ${formData.name}\nEmail: ${formData.email}\n\nMessage:\n${formData.message}`;

        if (navigator.clipboard) {
          try {
            await navigator.clipboard.writeText(messageText);
            toast.info("Message copied to clipboard! Please email it to aliqyaan12@gmail.com");
          } catch (clipboardError) {
            toast.error("Please email your message directly to aliqyaan12@gmail.com");
          }
        } else {
          toast.error("Please email your message directly to aliqyaan12@gmail.com");
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const fieldClass = `block w-full rounded-none border-0 border-b bg-transparent py-2.5 text-base transition-colors placeholder:opacity-60 focus:border-(--contact-focus) focus:outline-none ${darkMode ? 'border-white/20' : 'border-black/20'}`;

  return (
    <section
      id="contact"
      ref={sectionRef}
      className="px-3 py-14 sm:px-6 sm:py-16"
      aria-label="Contact information and form"
    >
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        variants={staggerContainer}
        className="mx-auto max-w-4xl text-center"
      >
        <motion.h2 variants={fadeInUp} className="mb-3 text-3xl font-bold tracking-tight sm:text-4xl">
          Let&apos;s{' '}
          <span style={{ color: currentTheme.primary }}>Connect</span>
        </motion.h2>

        <motion.p variants={fadeInUp} className="text-base leading-relaxed opacity-80 sm:text-lg">
          Open to collaborations, internships, or a quick chat.
        </motion.p>

        <motion.div
          variants={fadeInUp}
          className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-sm"
          style={{ color: currentTheme.primary }}
        >
          <EmailCopyButton currentTheme={currentTheme} />
          <a
            href="https://instagram.com/aliqyaan_12"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1 font-medium hover:underline"
          >
            Instagram <ArrowUpRight size={14} aria-hidden="true" />
          </a>
          <a
            href="https://www.linkedin.com/in/aliqyaan-mahimwala/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center gap-1 font-medium hover:underline"
          >
            LinkedIn <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </motion.div>

        <motion.form
          variants={fadeInUp}
          onSubmit={handleSubmit}
          className="mx-auto mt-7 max-w-lg space-y-6 text-left"
          style={{ '--contact-focus': currentTheme.primary, '--focus-ring-color': 'transparent' }}
        >
          <div hidden aria-hidden="true">
            <label htmlFor="website">Website</label>
            <input
              type="text"
              id="website"
              name="website"
              value={formData.website}
              onChange={handleInputChange}
              tabIndex={-1}
              autoComplete="off"
            />
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="block text-sm font-medium">Name</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className={fieldClass}
                placeholder="Your name"
                required
                autoComplete="name"
              />
            </div>
            <div>
              <label htmlFor="email" className="block text-sm font-medium">Email</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                className={fieldClass}
                placeholder="Your email address"
                required
                autoComplete="email"
              />
            </div>
          </div>

          <div>
            <label htmlFor="message" className="block text-sm font-medium">Message</label>
            <textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleInputChange}
              rows={3}
              className={`${fieldClass} resize-none`}
              placeholder="Your message"
              required
            />
          </div>

          <motion.button
            type="submit"
            disabled={isSubmitting}
            whileHover={{ scale: isSubmitting ? 1 : 1.01 }}
            whileTap={{ scale: isSubmitting ? 1 : 0.99 }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="min-h-11 cursor-pointer rounded-xl px-6 py-2.5 font-medium disabled:cursor-not-allowed disabled:opacity-70 focus-visible:ring-2 focus-visible:ring-offset-2"
            style={{
              backgroundColor: currentTheme.primary,
              color: currentTheme.primaryText,
              '--tw-ring-color': currentTheme.primary
            }}
          >
            {isSubmitting ? 'Sending...' : 'Send Message'}
          </motion.button>
        </motion.form>
      </motion.div>
    </section>
  );
};

export default ContactSection;
