import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../../utils/api';
import { useAuth } from '../../../context/AuthContext';
import { Page } from '../../components/Shell';
import Icon from '../../components/Icon';
import { Btn, KCard, Badge, Modal, Field, KPI } from '../../components/primitives';

const ROLE_LABEL = {
  platformAdmin: 'Bosh administrator',
  superadmin:    'Club admini',
  admin:         'Menejer',
  cashier:       'Kassir',
};
const ROLE_TONE = {
  platformAdmin: 'success',
  superadmin:    'info',
  admin:         'warn',
  cashier:       'default',
};

export default function Admins() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [showNew, setShowNew] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    const [u, c] = await Promise.all([
      api.get('/users').catch(() => ({ data: [] })),
      api.get('/fitos/clubs').catch(() => ({ data: [] })),
    ]);
    setUsers(u.data || []);
    setClubs(c.data || []);
  };
  useEffect(() => { load(); }, []);

  const counts = {
    platformAdmin: users.filter(u => u.role === 'platformAdmin').length,
    superadmin:    users.filter(u => u.role === 'superadmin').length,
    admin:         users.filter(u => u.role === 'admin').length,
    cashier:       users.filter(u => u.role === 'cashier').length,
  };

  const initials = (u) => ((u.name?.[0] || '') + (u.surname?.[0] || '')).toUpperCase();

  return (
    <Page
      crumbs={['KiGo', 'Tizim', 'Adminlar']}
      title="Adminlar"
      subtitle={`${users.length} ta foydalanuvchi · ${Object.keys(counts).filter(k => counts[k]).length} ta rol`}
      actions={<Btn variant="primary" icon="plus" size="sm" onClick={() => { setEditing(null); setShowNew(true); }}>Yangi admin</Btn>}
    >
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
        {[
          { i: 'shield', t: ROLE_LABEL.platformAdmin, c: counts.platformAdmin, d: "To'liq huquq", cl: 'var(--accent-hover)' },
          { i: 'building', t: ROLE_LABEL.superadmin, c: counts.superadmin, d: 'Club to\'liq', cl: 'var(--info)' },
          { i: 'user', t: ROLE_LABEL.admin, c: counts.admin, d: 'Menejer', cl: 'var(--warn)' },
          { i: 'wallet', t: ROLE_LABEL.cashier, c: counts.cashier, d: 'Kassa va mijoz', cl: 'var(--muted)' },
        ].map((r, i) => (
          <div key={i} style={{ padding: 14, borderRadius: 10, background: 'var(--card)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--bg-soft)', display: 'grid', placeItems: 'center', color: r.cl }}>
              <Icon name={r.i} size={18} />
            </div>
            <div>
              <div style={{ fontWeight: 600, fontSize: 13 }}>{r.t} · {r.c}</div>
              <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{r.d}</div>
            </div>
          </div>
        ))}
      </div>

      <KCard noBody>
        <table className="kg-table">
          <thead>
            <tr>
              <th>Foydalanuvchi</th>
              <th>Login</th>
              <th>Rol</th>
              <th>Club</th>
              <th>Holat</th>
              <th style={{ width: 60 }}></th>
            </tr>
          </thead>
          <tbody>
            {users.length === 0 ? (
              <tr><td colSpan={6} style={{ padding: 30, textAlign: 'center', color: 'var(--muted)' }}>Foydalanuvchilar yo'q</td></tr>
            ) : users.map(u => (
              <tr key={u._id}>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className="kg-avatar" style={{ width: 32, height: 32 }}>{initials(u)}</div>
                    <div>
                      <div style={{ fontWeight: 600 }}>
                        {u.name} {u.surname}
                        {u._id === user?.id && <span style={{ marginLeft: 6, fontSize: 10, color: 'var(--accent-hover)', fontWeight: 700, padding: '1px 6px', background: 'var(--accent-soft)', borderRadius: 4 }}>SIZ</span>}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--muted)' }}>{u.phone || '—'}</div>
                    </div>
                  </div>
                </td>
                <td className="muted" style={{ fontFamily: 'var(--font-mono)' }}>{u.login}</td>
                <td><Badge tone={ROLE_TONE[u.role]}>{ROLE_LABEL[u.role] || u.role}</Badge></td>
                <td>{u.club?.name || clubs.find(c => c._id === u.club)?.name || (u.role === 'platformAdmin' ? '— Platform —' : '—')}</td>
                <td>{u.isActive !== false ? <Badge tone="success" dot>Faol</Badge> : <Badge tone="warn" dot>Bloklangan</Badge>}</td>
                <td><div className="row-actions"><div className="ia" title="Tahrirlash" onClick={() => { setEditing(u); setShowNew(true); }}><Icon name="edit" /></div></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </KCard>

      {showNew && <UserModal initial={editing} clubs={clubs} onClose={() => { setEditing(null); setShowNew(false); }} onSave={async (data) => {
        try {
          if (editing) await api.put(`/users/${editing._id}`, data);
          else await api.post('/users', data);
          toast.success('Saqlandi'); setShowNew(false); setEditing(null); load();
        } catch (e) { toast.error(e.response?.data?.message || 'Xato'); }
      }} />}
    </Page>
  );
}

function UserModal({ initial, clubs, onClose, onSave }) {
  const [f, setF] = useState(initial || {
    name: '', surname: '', login: '', password: '', role: 'admin', club: '', phone: '', isActive: true,
  });
  return (
    <Modal
      open
      title={initial ? 'Foydalanuvchini tahrirlash' : 'Yangi foydalanuvchi'}
      onClose={onClose}
      width={520}
      footer={<>
        <Btn variant="ghost" size="sm" onClick={onClose}>Bekor qilish</Btn>
        <Btn variant="primary" size="sm" icon="check" onClick={() => {
          if (!f.name || !f.surname || !f.login || (!initial && !f.password)) return toast.error('Majburiy maydonlar');
          onSave({ ...f });
        }}>Saqlash</Btn>
      </>}
    >
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Field label="Ism" required><input className="kg-input" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Familiya" required><input className="kg-input" value={f.surname} onChange={e => setF({ ...f, surname: e.target.value })} /></Field>
        <Field label="Login" required><input className="kg-input" value={f.login} onChange={e => setF({ ...f, login: e.target.value })} style={{ fontFamily: 'var(--font-mono)' }} /></Field>
        <Field label={initial ? 'Yangi parol (bo\'sh — o\'zgarmaydi)' : 'Parol'} required={!initial}>
          <input className="kg-input" type="password" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} />
        </Field>
        <Field label="Rol">
          <select className="kg-select" value={f.role} onChange={e => setF({ ...f, role: e.target.value })}>
            <option value="platformAdmin">Bosh administrator</option>
            <option value="superadmin">Club admini</option>
            <option value="admin">Menejer</option>
            <option value="cashier">Kassir</option>
          </select>
        </Field>
        <Field label="Club">
          <select className="kg-select" value={f.club || ''} onChange={e => setF({ ...f, club: e.target.value || null })} disabled={f.role === 'platformAdmin'}>
            <option value="">— Platform —</option>
            {clubs.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </Field>
        <Field label="Telefon" style={{ gridColumn: 'span 2' }}>
          <input className="kg-input" value={f.phone || ''} onChange={e => setF({ ...f, phone: e.target.value })} style={{ fontFamily: 'var(--font-mono)' }} />
        </Field>
      </div>
    </Modal>
  );
}
