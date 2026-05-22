import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate, Outlet } from 'react-router-dom';
import Icon from './Icon';
import { useAuth } from '../../context/AuthContext';

/* ----------------------------- nav definitions ----------------------------- */

const NAV_SUPER = [
  { group: 'Asosiy', items: [
    { id: 'dashboard', to: '/k', label: 'Boshqaruv paneli', icon: 'dashboard', end: true },
  ]},
  { group: 'Geografiya', items: [
    { id: 'regions',   to: '/k/regions',   label: 'Viloyatlar',    icon: 'map' },
    { id: 'districts', to: '/k/districts', label: 'Tumanlar',      icon: 'pin' },
  ]},
  { group: 'Tarmoq', items: [
    { id: 'clubs',   to: '/k/clubs',   label: 'Mijoz clublar', icon: 'building' },
    { id: 'tariffs', to: '/k/tariffs', label: 'Tariflar',      icon: 'layers' },
    { id: 'dealers', to: '/k/dealers', label: 'Dillerlar',     icon: 'handshake' },
  ]},
  { group: 'Hisobotlar', items: [
    { id: 'dealer-report', to: '/k/dealer-report', label: 'Dillerlar hisoboti', icon: 'trend' },
    { id: 'finance',       to: '/k/finance',       label: "Moliya / To'lovlar", icon: 'wallet' },
  ]},
  { group: 'Tizim', items: [
    { id: 'admins',  to: '/k/admins',   label: 'Adminlar',         icon: 'users' },
    { id: 'notifs',  to: '/k/notifs',   label: 'Notifikatsiyalar', icon: 'bell' },
    { id: 'audit',   to: '/k/audit',    label: 'Audit log',        icon: 'log' },
    { id: 'settings',to: '/k/settings', label: 'Sozlamalar',       icon: 'settings' },
  ]},
];

const NAV_ADMIN = [
  { group: 'Asosiy', items: [
    { id: 'dashboard', to: '/a',          label: "Boshqaruv paneli", icon: 'dashboard', end: true },
    { id: 'kassa',     to: '/a/kassa',    label: 'Kassa',            icon: 'cart' },
  ]},
  { group: 'Mijozlar', items: [
    { id: 'mijozlar',  to: '/a/mijozlar', label: 'Mijozlar',  icon: 'users' },
    { id: 'tariflar',  to: '/a/tariflar', label: 'Tariflar',  icon: 'layers' },
  ]},
  { group: 'Operatsiya', items: [
    { id: 'xodimlar',  to: '/a/xodimlar', label: 'Xodimlar',  icon: 'user' },
    { id: 'ombor',     to: '/a/ombor',    label: 'Ombor',     icon: 'package' },
    { id: 'filiallar', to: '/a/filiallar',label: 'Filiallar', icon: 'building' },
  ]},
  { group: 'Hisobotlar', items: [
    { id: 'hisobotlar',to: '/a/hisobotlar', label: 'Hisobotlar', icon: 'chart' },
  ]},
  { group: 'Tizim', items: [
    { id: 'sozlamalar',to: '/a/sozlamalar', label: 'Sozlamalar', icon: 'settings' },
    { id: 'profil',    to: '/a/profil',     label: 'Profil',     icon: 'user' },
  ]},
];

const NAV_MANAGER = [
  { group: 'Bugun', items: [
    { id: 'dashboard', to: '/m',          label: "Bugungi panel", icon: 'dashboard', end: true },
    { id: 'kassa',     to: '/m/kassa',    label: 'Kassa',         icon: 'cart' },
    { id: 'scan',      to: '/m/scan',     label: 'QR skaner',     icon: 'qr' },
  ]},
  { group: 'Mijozlar', items: [
    { id: 'mijozlar',  to: '/m/mijozlar', label: 'Mijozlar',      icon: 'users' },
    { id: 'tashriflar',to: '/m/tashriflar', label: 'Tashriflar',  icon: 'clock' },
  ]},
  { group: 'Boshqa', items: [
    { id: 'tariflar',  to: '/m/tariflar', label: 'Tariflar',      icon: 'layers' },
    { id: 'profil',    to: '/m/profil',   label: 'Profil',        icon: 'user' },
  ]},
];

const NAV_USER = [
  { group: 'Asosiy', items: [
    { id: 'home',    to: '/u',         label: 'Bosh sahifa', icon: 'home',  end: true },
    { id: 'kassa',   to: '/u/kassa',   label: 'Kassa',       icon: 'cart' },
  ]},
  { group: 'Tarix', items: [
    { id: 'visits',  to: '/u/visits',  label: 'Tashriflar',  icon: 'clock' },
    { id: 'profile', to: '/u/profile', label: 'Profil',      icon: 'user' },
  ]},
];

const NAV_BY_ROLE = {
  platformAdmin: NAV_SUPER,
  superadmin:    NAV_ADMIN,
  admin:         NAV_MANAGER,
  cashier:       NAV_USER,
  user:          NAV_USER,
};

const ROLE_LABEL = {
  platformAdmin: 'Super admin',
  superadmin:    'Club administrator',
  admin:         'Menejer',
  cashier:       'Kassir',
  user:          'Mijoz',
};

/* --------------------------------- Sidebar -------------------------------- */

export function Sidebar({ items, roleLabel = 'Super admin' }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const initials = ((user?.name?.[0] || '') + (user?.surname?.[0] || '')).toUpperCase() || 'U';
  const fullName = `${user?.name || ''} ${user?.surname || ''}`.trim() || 'Foydalanuvchi';

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside className="kg-side">
      <div className="kg-logo">
        <div className="kg-logo-mark">K</div>
        <div>
          <div className="kg-logo-name">KiGo</div>
          <div className="kg-logo-sub">{roleLabel}</div>
        </div>
      </div>

      {items.map((g, gi) => (
        <React.Fragment key={gi}>
          <div className="kg-nav-group">{g.group}</div>
          {g.items.map(it => (
            <NavLink
              key={it.id}
              to={it.to}
              end={it.end}
              className={({ isActive }) => `kg-nav-item ${isActive ? 'active' : ''}`}
            >
              <Icon name={it.icon} size={16} />
              <span>{it.label}</span>
              {it.badge && <span className="badge-r">{it.badge}</span>}
            </NavLink>
          ))}
        </React.Fragment>
      ))}

      <div className="kg-side-foot">
        <div className="kg-avatar">{initials}</div>
        <div style={{ minWidth: 0, flex: 1 }}>
          <div className="nm" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{fullName}</div>
          <div className="rl">{roleLabel}</div>
        </div>
        <Icon name="logout" size={16} onClick={handleLogout} style={{ cursor: 'pointer', color: 'var(--muted)' }} />
      </div>
    </aside>
  );
}

/* --------------------------------- Topbar --------------------------------- */

export function Topbar({ crumbs = [], onSearch, lang = 'UZ', notif = true, onLangChange }) {
  const [q, setQ] = useState('');
  return (
    <div className="kg-top">
      <div className="kg-crumbs">
        {crumbs.map((c, i) => (
          <React.Fragment key={i}>
            {i > 0 && <span className="sep">/</span>}
            {i === crumbs.length - 1 ? <b>{c}</b> : <span>{c}</span>}
          </React.Fragment>
        ))}
      </div>
      <div className="kg-search">
        <Icon name="search" size={16} />
        <input
          placeholder="Qidirish..."
          value={q}
          onChange={e => { setQ(e.target.value); onSearch && onSearch(e.target.value); }}
        />
        <span className="kbd">⌘K</span>
      </div>
      <div className="kg-lang">
        {['UZ', 'RU', 'EN'].map(l => (
          <span key={l} className={lang === l ? 'on' : ''} onClick={() => onLangChange && onLangChange(l)}>{l}</span>
        ))}
      </div>
      <button className="kg-top-btn" title="Notifikatsiyalar">
        <Icon name="bell" />
        {notif && <span className="dot" />}
      </button>
    </div>
  );
}

/* ---------------------------------- Page ---------------------------------- */

export function Page({ crumbs, title, subtitle, actions, children }) {
  return (
    <>
      <Topbar crumbs={crumbs} />
      <div className="kg-page">
        {(title || subtitle || actions) && (
          <div className="kg-page-head">
            <div>
              {title && <h1>{title}</h1>}
              {subtitle && <p>{subtitle}</p>}
            </div>
            {actions && <div className="actions">{actions}</div>}
          </div>
        )}
        {children}
      </div>
    </>
  );
}

/* ----------------------------- Role-based shell --------------------------- */

export default function KigoShell({ role }) {
  const { user } = useAuth();
  const r = role || user?.role || 'cashier';
  const items = NAV_BY_ROLE[r] || NAV_USER;
  const label = ROLE_LABEL[r] || 'Foydalanuvchi';
  return (
    <div className="kg-app">
      <Sidebar items={items} roleLabel={label} />
      <div className="kg-main">
        <Outlet />
      </div>
    </div>
  );
}
