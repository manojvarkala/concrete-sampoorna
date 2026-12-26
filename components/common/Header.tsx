import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { BookOpen, HelpCircle, Home, Info, LayoutDashboard, LogIn, LogOut, Shield, User, Users } from 'lucide-react';
import Logo from './Logo';
import { useAppContext } from '../../context/AppContext';
import { APP_TITLE, BRAND_NAME } from '../../constants';

const link = ({ isActive }: { isActive: boolean }) => `hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium sm:flex ${isActive ? 'bg-white/15 text-white' : 'text-primary-100 hover:bg-white/10 hover:text-white'}`;
const Header: React.FC = () => {
  const { user, logout } = useAppContext();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const handleLogout = () => { logout(); navigate('/'); setOpen(false); };
  return (
    <header className="sticky top-0 z-40 bg-primary-900 text-white shadow-lg">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <NavLink to="/" className="flex items-center gap-3">
          <Logo size={42} />
          <span className="leading-tight"><span className="block text-lg font-extrabold">{APP_TITLE}</span><span className="block text-[11px] font-semibold uppercase tracking-[.2em] text-gold-400">{BRAND_NAME}</span></span>
        </NavLink>
        <nav className="flex items-center gap-1">
            <NavLink to="/" end className={link}><Home className="h-4 w-4" />Home</NavLink>
            <NavLink to="/bookstore" className={link}><BookOpen className="h-4 w-4" />Bookstore</NavLink>
            <NavLink to="/trainers" className={link}><Users className="h-4 w-4" />Trainers</NavLink>
            <NavLink to="/about" className={link}><Info className="h-4 w-4" />About</NavLink>
            {!user && <NavLink to="/login" className="ml-2 flex items-center gap-1.5 rounded-lg bg-gold-500 px-3 py-2 text-sm font-bold text-primary-950 hover:bg-gold-400"><LogIn className="h-4 w-4" />Sign in</NavLink>}
        {user && (<>
            <NavLink to="/dashboard" className={link}><LayoutDashboard className="h-4 w-4" />Dashboard</NavLink>
            <NavLink to="/instructions" className={link}><HelpCircle className="h-4 w-4" />Help</NavLink>
            {user.type === 'admin' && <NavLink to="/admin" className={link}><Shield className="h-4 w-4" />Admin</NavLink>}
            <div className="relative ml-2">
              <button onClick={() => setOpen(!open)} className="flex items-center gap-2 rounded-full bg-white/10 py-1.5 pl-1.5 pr-3 hover:bg-white/20">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold-500 font-bold text-primary-950">{user.name.charAt(0).toUpperCase()}</span>
                <span className="hidden max-w-36 truncate text-sm font-medium sm:inline">{user.name}</span>
              </button>
              {open && (
                <div className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-2xl bg-white py-1 text-slate-700 shadow-xl ring-1 ring-black/10 dark:bg-slate-900 dark:text-slate-200">
                  <div className="border-b px-4 py-3 dark:border-slate-800"><p className="truncate font-semibold">{user.name}</p><p className="truncate text-xs text-slate-500">{user.email}</p><p className="mt-1 text-xs font-semibold uppercase tracking-wide text-gold-600">{user.type}</p></div>
                  <button onClick={() => { navigate('/profile'); setOpen(false); }} className="flex w-full items-center px-4 py-2.5 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"><User className="mr-2 h-4 w-4" />My Profile</button>
                  <button onClick={handleLogout} className="flex w-full items-center px-4 py-2.5 text-sm hover:bg-slate-100 dark:hover:bg-slate-800"><LogOut className="mr-2 h-4 w-4" />Logout</button>
                </div>
              )}
            </div>
        </>)}
          </nav>
      </div>
    </header>
  );
};
export default Header;
