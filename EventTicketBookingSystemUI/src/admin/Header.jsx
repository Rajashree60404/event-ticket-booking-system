
import { Menu, Bell, ShieldCheck } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const pageTitles = {
  '/admin': 'Dashboard Overview',
  '/admin/events': 'Manage Events',
  '/admin/events/create': 'Create New Event',
};

export default function AdminHeader({ onMenuClick }) {
  const location = useLocation();

  const title =
    location.pathname.startsWith('/admin/events/edit/')
      ? 'Edit Event'
      : pageTitles[location.pathname] || 'Admin Panel';

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-white/10 bg-[#080b14]/90 px-5 backdrop-blur-xl md:px-8">

      <div className="flex items-center gap-4">
        <button
          onClick={onMenuClick}
          className="rounded-xl border border-white/10 p-2 text-gray-300 hover:bg-white/5 lg:hidden"
          aria-label="Open menu"
        >
          <Menu size={21} />
        </button>

        <div>
          <h1 className="text-lg font-bold text-white md:text-xl">
            {title}
          </h1>
          <p className="hidden text-xs text-gray-500 sm:block">
            Manage your events and experiences
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4">
        <div className="hidden items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 sm:flex">
          <span className="h-2 w-2 rounded-full bg-emerald-400" />
          <span className="text-xs font-medium text-emerald-300">
            Admin access
          </span>
        </div>

        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-purple-500/20 bg-purple-500/10 text-purple-300">
          <ShieldCheck size={21} />
        </div>
      </div>
    </header>
  );
}
