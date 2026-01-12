import React from "react";

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 py-12 px-6">
      <div className="container mx-auto grid grid-cols-1 md:grid-cols-3 gap-8 text-center md:text-left">
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">BeyondBook</h3>
          <p className="text-sm mb-4">
            Your personal universe of books and reading communities. Join us to
            explore, connect, and share your love for literature.
          </p>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">Quick Links</h3>
          <ul className="space-y-2">
            <li>
              <a href="#" className="hover:text-white transition-colors">
                About Us
              </a>
            </li>
            <li>
              <a href="#" className="hover:text-white transition-colors">
                Services
              </a>
            </li>
            <li>
              <a href="#" className="hover:text-white transition-colors">
                Contact
              </a>
            </li>
            <li>
              <a href="#" className="hover:text-white transition-colors">
                Privacy Policy
              </a>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white mb-4">
            Connect With Us
          </h3>
          {/* Replace with actual social media icons or links */}
          <p className="text-sm">Follow us on X, LinkedIn, etc.</p>
        </div>
      </div>
      <div className="mt-12 border-t border-slate-700 pt-8 text-center">
        <p className="text-sm">
          &copy; {new Date().getFullYear()} BeyondBook. All rights reserved.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
