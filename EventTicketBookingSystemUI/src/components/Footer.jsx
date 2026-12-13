
import { Link } from 'react-router-dom';
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFacebookF,
  faInstagram,
  faXTwitter,
  faLinkedinIn,
} from "@fortawesome/free-brands-svg-icons";
import { Icon, Ticket } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-24 border-t border-white/10 bg-[#0b0e19]">
      <div className="page-container grid gap-12 py-14 md:grid-cols-4">

        <div className="md:col-span-2">
          <Link to="/" className="flex items-center gap-2">
            <div className="rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 p-2">
              <Ticket size={22} />
            </div>
            <span className="font-['Outfit'] text-2xl font-bold">
              Event<span className="text-purple-400">ra</span>
            </span>
          </Link>

          <p className="mt-5 max-w-sm text-sm leading-7 text-gray-400">
            Discover extraordinary experiences, explore exciting events
            and create unforgettable memories.
          </p>

          <div className="mt-6 flex gap-3">
            <FontAwesomeIcon icon={faFacebookF} />
<FontAwesomeIcon icon={faInstagram} />
<FontAwesomeIcon icon={faXTwitter} />
<FontAwesomeIcon icon={faLinkedinIn} />
             <a
              
                href="#"
                aria-label="Social media"
                className="rounded-xl border border-white/10 p-3 text-gray-400 transition hover:border-purple-500 hover:bg-purple-500/10 hover:text-white"
              >
                <Icon size={18} />
              </a>
            
          </div>
        </div>

        <div>
          <h3 className="mb-5 font-semibold text-white">Explore</h3>
          <div className="flex flex-col gap-4 text-sm text-gray-400">
            <Link to="/" className="hover:text-purple-400">All Events</Link>
            <Link to="/" className="hover:text-purple-400">Concerts</Link>
            <Link to="/" className="hover:text-purple-400">Sports</Link>
            <Link to="/" className="hover:text-purple-400">Conferences</Link>
          </div>
        </div>

        <div>
          <h3 className="mb-5 font-semibold text-white">Your Account</h3>
          <div className="flex flex-col gap-4 text-sm text-gray-400">
            <Link to="/login" className="hover:text-purple-400">Login</Link>
            <Link to="/register" className="hover:text-purple-400">Create Account</Link>
            <Link to="/bookings" className="hover:text-purple-400">My Bookings</Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="page-container flex flex-col justify-between gap-3 py-6 text-xs text-gray-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Eventra. All rights reserved.</p>
          <p>Made for unforgettable experiences.</p>
        </div>
      </div>
    </footer>
  );
}
