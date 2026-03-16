import { NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard, Users, Building2, CalendarOff,
  Banknote, ClipboardList, Settings, LogOut, Menu,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import api from '../api/client';

const navItems = [
  { path: '/',           label: 'Dashboard',   Icon: LayoutDashboard },
  { path: '/employees',  label: 'Employees',   Icon: Users           },
  { path: '/departments',label: 'Departments', Icon: Building2       },
  { path: '/leaves',     label: 'Leaves',      Icon: CalendarOff     },
  { path: '/salaries',   label: 'Salaries',    Icon: Banknote        },
  { path: '/attendance', label: 'Attendance',  Icon: ClipboardList   },
  { path: '/settings',   label: 'Settings',    Icon: Settings        },
];

function SidebarContent({ admin, logout, onNav, companyName }) {
  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-slate-900 to-indigo-950 text-white w-64 shrink-0">
      <div className="px-5 py-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center font-bold text-xl shadow-lg">E</div>
          <div>
            <p className="font-bold text-sm leading-tight">{companyName || 'EMS'}</p>
            <p className="text-xs text-indigo-300">Admin Portal</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ path, label, Icon }) => (
          <NavLink
            key={path}
            to={path}
            end={path === '/'}
            onClick={onNav}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-300 hover:bg-white/10 hover:text-white'
              }`
            }
          >
            <Icon size={16} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="px-4 py-4 border-t border-white/10">
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-xs font-bold uppercase shrink-0">
            {admin?.email?.[0] || 'A'}
          </div>
          <p className="text-xs text-slate-300 truncate">{admin?.email}</p>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 w-full rounded-lg px-3 py-2 text-sm text-rose-400 hover:bg-rose-900/30 hover:text-rose-300 transition"
        >
          <LogOut size={14} /> Sign out
        </button>
      </div>
    </div>
  );
}

export default function Layout() {
  const { admin, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [companyName, setCompanyName] = useState('');

  useEffect(() => {
    api.get('/settings').then(({ data }) => setCompanyName(data.companyName)).catch(() => {});
  }, []);

  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <div className="hidden lg:block sticky top-0 h-screen shrink-0">
        <SidebarContent admin={admin} logout={logout} onNav={() => {}} companyName={companyName} />
      </div>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <SidebarContent admin={admin} logout={logout} onNav={() => setSidebarOpen(false)} companyName={companyName} />
          <div className="flex-1 bg-black/50 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
        </div>
      )}

      {/* Page area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile topbar */}
        <header className="lg:hidden flex items-center gap-3 px-4 py-3 bg-white border-b border-slate-200 shadow-sm sticky top-0 z-10">
          <button onClick={() => setSidebarOpen(true)} className="text-slate-600 hover:text-slate-900">
            <Menu size={22} />
          </button>
          <span className="font-bold text-slate-800">{companyName || 'EMS'}</span>
        </header>

        <main className="flex-1 p-4 md:p-6 lg:p-8 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
