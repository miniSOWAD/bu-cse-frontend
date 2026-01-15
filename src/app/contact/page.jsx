import Image from "next/image";
import {
  FaLocationDot,
  FaPhone,
  FaEnvelope,
  FaFacebookF,
  FaXTwitter,
  FaLinkedinIn,
  FaYoutube,
  FaInstagram,
  
} from "react-icons/fa6";

export const metadata = {
  title: "Contact | Department of CSE, Barishal University",
  description: "Get in touch with the Department of CSE, Barishal University.",
};

export default function ContactPage() {
  return (
    <>
      {/* HERO */}
      <section id="contact-hero" className="relative">
        {/* Background */}
        <div className="absolute inset-0">
          {/* If your image is directly in /public, use "/calendar.jpg".
              If it's under /public/img, change to "/img/calendar.jpg". */}
          <Image
            src="/calendar.jpg"
            alt="Contact background"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-black/50" />
        </div>

        {/* Content */}
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 text-center text-white">
          <h1 className="text-4xl md:text-5xl font-extrabold">Get in Touch</h1>
          <p className="mt-3 text-lg text-white/90 max-w-2xl mx-auto">
            Have questions about admissions, programs, or research? We’re here
            to help you.
          </p>
        </div>
      </section>

      {/* CONTACT INFO */}
      <section id="contact-info" className="py-16 bg-bu-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-3 gap-8">
            {/* Address */}
            <div className="bg-white rounded-xl p-6 shadow-soft border border-bu-200/60 text-center">
              <div className="text-bu-600 text-3xl mb-3 grid place-items-center">
                <FaLocationDot />
              </div>
              <h3 className="text-lg font-semibold text-bu-600">Our Location</h3>
              <p className="mt-2 text-slate-700 text-sm">
                Department of CSE <br />
                Barishal University <br />
                Barishal, Bangladesh
              </p>
            </div>

            {/* Phone */}
            <div className="bg-white rounded-xl p-6 shadow-soft border border-bu-200/60 text-center">
              <div className="text-bu-600 text-3xl mb-3 grid place-items-center">
                <FaPhone />
              </div>
              <h3 className="text-lg font-semibold text-bu-600">Call Us</h3>
              <p className="mt-2 text-slate-700 text-sm">
                +880-0000-000000 <br />
                +880-1111-111111
              </p>
            </div>

            {/* Email */}
            <div className="bg-white rounded-xl p-6 shadow-soft border border-bu-200/60 text-center">
              <div className="text-bu-600 text-3xl mb-3 grid place-items-center">
                <FaEnvelope />
              </div>
              <h3 className="text-lg font-semibold text-bu-600">Email</h3>
              <p className="mt-2 text-slate-700 text-sm">
                <a href="mailto:cse@bu.ac.bd" className="hover:text-bu-400">
                  cse@bu.ac.bd
                </a>{" "}
                <br />
                <a href="mailto:info@bu.ac.bd" className="hover:text-bu-400">
                  info@bu.ac.bd
                </a>
              </p>
            </div>
          </div>

          {/* Office hours & socials */}
          <div className="mt-12 grid md:grid-cols-2 gap-8">
            {/* Office hours */}
            <div className="bg-white rounded-xl p-6 shadow-soft border border-bu-200/60">
              <h3 className="text-lg font-semibold text-bu-600 mb-2">
                Office Hours
              </h3>
              <p className="text-slate-700 text-sm">
                Sunday – Thursday: 9:00 AM – 5:00 PM <br />
                Closed on Friday & Saturday
              </p>
            </div>

            {/* Social media */}
            <div className="bg-white rounded-xl p-6 shadow-soft border border-bu-200/60">
              <h3 className="text-lg font-semibold text-bu-600 mb-2">
                Connect with Us
              </h3>
              <div className="flex gap-4 text-bu-600 text-2xl">
                <a href="#" aria-label="Facebook" className="hover:text-bu-400">
                  <FaFacebookF />
                </a>
                <a href="#" aria-label="Twitter" className="hover:text-bu-400">
                  <FaXTwitter />
                </a>
                <a href="#" aria-label="LinkedIn" className="hover:text-bu-400">
                  <FaLinkedinIn />
                </a>
                <a href="#" aria-label="YouTube" className="hover:text-bu-400">
                  <FaYoutube />
                </a>
                <a href="#" aria-label="Instagram" className="hover:text-bu-400">
                  <FaInstagram />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
