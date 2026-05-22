import React, { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../../utils/api';
import { Page } from '../../components/Shell';
import Icon from '../../components/Icon';
import { Btn, KCard, Badge, Empty, Field, Modal, KPI } from '../../components/primitives';

export default function Dealers() {
  const [dealers, setDealers] = useState([]);
  const [regions, setRegions] = useState([]);
  const [search, setSearch] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [editing, setEditing] = useState(null);

  const load = async () => {
    const [d, r] = await Promise.all([
      api.get('/fitos/dealers').catch(() => ({ data: [] })),
      api.get('/fitos/regions').catch(() => ({ data: [] })),
    ]);
    setDealers(d.data || []);
    setRegions(r.data || []);
  };
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    if (!search) return dealers;
    const q = search.toLowerCase();
    return dealers.filter(d =>
      (d.name + ' ' + d.surname).toLowerCase().includes(q) ||
      (d.phone || '').includes(q) ||
      (d.login || '').toLowerCase().includes(q),
    );
  }, [dealers, search]);

  const initials = (d) => ((d.name?.[0] || '') + (d.surname?.[0] || '')).toUpperCase();

  const remove = async (d) => {
    if (!confirm(`"${d.name} ${d.surname}" dillerini o'chirasizmi?`)) return;
    await api.delete(`/fitos/dealers/${d._id}`); toast.success("O'chirildi"); load();
  };

  const save = async (data) => {
    try {
      if (editing) await api.put(`/fitos/dealers/${editing._id}`, data);
      else await api.post('/fitos/dealers', data);
      toast.success('Saqlandi');
      setEditing(null); setShowNew(false); load();
    } catch (e) { toast.error(e.response?.data?.message || 'Xato'); }
  };

  const active = dealers.filter(d => d.isActive !== false).length;

  return (
    <Page
      crumbs={['KiGo', 'Dillerlar']}
      title="Dillerlar"
      subtitle={`${dealers.length} ta diller · ${regions.length} viloyatda`}
      actions={
        <>
          <Btn icon="download" size="sm">Eksport</Btn>
          <Btn variant="primary" icon="plus" size="sm" onClick={() => { setEditing(null); setShowNew(true); }}>Yangi diller</Btn>
        </>
      }
    >
      <div className="kpi-grid" style={{ marginBottom: 16 }}>
        <KPI label="Jami dillerlar" value={dealers.length} delta={`${active} faol · ${dealers.length - active} sust`} />
        <KPI label="Viloyat qamrovi" value={new Set(dealers.map(d => d.region?._id)).size} delta={`${regions.length}`} deltaMuted="viloyatdan" />
        <KPI label="Maxsus huquqlar" value={dealers.filter(d => d.permissions?.canCreateClub).length} delta="club yarata oladi" deltaMuted="" />
        <KPI label="Bog'lanishlar" value={dealers.filter(d => d.permissions?.canMessageClubs).length} delta="xabarlasha oladi" deltaMuted="" />
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <div className="kg-search" style={{ marginLeft: 0, width: 320 }}>
          <Icon name="search" size={14} />
          <input placeholder="Diller FIO, telefon yoki login" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
      </div>

      {filtered.length === 0 ? (
        <KCard>
          <Empty
            icon="handshake"
            title="Dillerlar yo'q"
            desc="Hududiy dillerlar tarmoqni kengaytirishga yordam beradi"
            actions={<Btn variant="primary" icon="plus" onClick={() => setShowNew(true)}>Birinchi dillerni qo'shish</Btn>}
          />
        </KCard>
      ) : (
        <KCard noBody>
          <table className="kg-table">
            <thead>
              <tr>
                <th>Diller</th>
                <th>Hudud</th>
                <th>Login</th>
                <th>Huquqlar</th>
                <th>Qo'shilgan</th>
                <th>Holat</th>
                <th style={{ width: 80 }}></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(d => (
                <tr key={d._id} onClick={() => { setEditing(d); setShowNew(true); }} style={{ cursor: 'pointer' }}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <div className="kg-avatar" style={{ width: 32, height: 32 }}>{initials(d)}</div>
                      <div>
                        <div style={{ fontWeight: 600 }}>{d.name} {d.surname}</div>
                        <div style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>{d.phone}</div>
                      </div>
                    </div>
                  </td>
                  <td>{d.region?.name || <span className="muted">—</span>}</td>
                  <td className="muted" style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{d.login}</td>
                  <td>
                    {[
                      d.permissions?.canCreateClub && 'Club+',
                      d.permissions?.canManageTariffs && 'Tarif',
                      d.permissions?.canViewPayments && "To'lov",
                      d.permissions?.canBlockClub && 'Blok',
                      d.permissions?.canMessageClubs && 'SMS',
                    ].filter(Boolean).map((p, i) => <Badge key={i} style={{ marginRight: 4 }}>{p}</Badge>)}
                  </td>
                  <td className="muted" style={{ fontSize: 12 }}>{new Date(d.createdAt || Date.now()).toLocaleDateString('uz-UZ')}</td>
                  <td>{d.isActive !== false ? <Badge tone="success" dot>Faol</Badge> : <Badge tone="warn" dot>Sust</Badge>}</td>
                  <td onClick={e => e.stopPropagation()}>
                    <div className="row-actions">
                      <div className="ia" title="Tahrirlash" onClick={() => { setEditing(d); setShowNew(true); }}><Icon name="edit" /></div>
                      <div className="ia" title="O'chirish" onClick={() => remove(d)}><Icon name="trash" /></div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </KCard>
      )}

      {showNew && <DealerModal initial={editing} regions={regions} onClose={() => { setEditing(null); setShowNew(false); }} onSave={save} />}
    </Page>
  );
}

function DealerModal({ initial, regions, onClose, onSave }) {
  const [f, setF] = useState(initial || {
    name: '', surname: '', phone: '', telegramUser: '', login: '', password: '', region: '',
    permissions: { canCreateClub: false, canManageTariffs: false, canViewPayments: false, canBlockClub: false, canMessageClubs: false },
    isActive: true,
  });

  const submit = () => {
    if (!f.name?.trim() || !f.surname?.trim() || !f.phone?.trim() || !f.login?.trim()) return toast.error('Majburiy maydonlar');
    if (!initial && !f.password) return toast.error("Parol kiriting");
    const body = { ...f, region: f.region || undefined };
    onSave(body);
  };

  return (
    <Modal
      open
      title={initial ? 'Dillerni tahrirlash' : 'Yangi diller'}
      sub="Diller hisobini yarating"
      onClose={onClose}
      width={620}
      footer={<>
        <Btn variant="ghost" size="sm" onClick={onClose}>Bekor qilish</Btn>
        <Btn variant="primary" size="sm" icon="check" onClick={submit}>Saqlash</Btn>
      </>}
    >
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Field label="Ism" required><input className="kg-input" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Familiya" required><input className="kg-input" value={f.surname} onChange={e => setF({ ...f, surname: e.target.value })} /></Field>
        <Field label="Telefon" required><input className="kg-input" value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} placeholder="+998 90 555 12 34" style={{ fontFamily: 'var(--font-mono)' }} /></Field>
        <Field label="Telegram"><input className="kg-input" value={f.telegramUser || ''} onChange={e => setF({ ...f, telegramUser: e.target.value })} placeholder="@username" /></Field>
        <Field label="Viloyat">
          <select className="kg-select" value={f.region?._id || f.region || ''} onChange={e => setF({ ...f, region: e.target.value })}>
            <option value="">— Hammasi —</option>
            {regions.map(r => <option key={r._id} value={r._id}>{r.name}</option>)}
          </select>
        </Field>
        <Field label="Holat">
          <select className="kg-select" value={f.isActive !== false ? '1' : '0'} onChange={e => setF({ ...f, isActive: e.target.value === '1' })}>
            <option value="1">Faol</option>
            <option value="0">Sust</option>
          </select>
        </Field>
        <Field label="Login" required><input className="kg-input" value={f.login} onChange={e => setF({ ...f, login: e.target.value })} style={{ fontFamily: 'var(--font-mono)' }} /></Field>
        <Field label={initial ? 'Yangi parol (bo\'sh — o\'zgarmaydi)' : 'Parol'} required={!initial}>
          <input className="kg-input" type="password" value={f.password || ''} onChange={e => setF({ ...f, password: e.target.value })} style={{ fontFamily: 'var(--font-mono)' }} />
        </Field>
        <Field label="Huquqlar" style={{ gridColumn: 'span 2' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
            {[
              ['canCreateClub', 'Club yarata oladi'],
              ['canManageTariffs', 'Tariflarni boshqaradi'],
              ['canViewPayments', "To'lovlarni ko'radi"],
              ['canBlockClub', 'Club bloklay oladi'],
              ['canMessageClubs', 'Clublarga xabar yuboradi'],
            ].map(([k, l]) => (
              <label key={k} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, padding: '6px 8px', border: '1px solid var(--border)', borderRadius: 6, cursor: 'pointer', background: f.permissions?.[k] ? 'var(--accent-soft-2)' : 'transparent' }}>
                <input type="checkbox" checked={!!f.permissions?.[k]} onChange={e => setF({ ...f, permissions: { ...f.permissions, [k]: e.target.checked } })} />
                {l}
              </label>
            ))}
          </div>
        </Field>
      </div>
    </Modal>
  );
}
