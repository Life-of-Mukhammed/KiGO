import React, { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../../utils/api';
import { Page } from '../../components/Shell';
import Icon from '../../components/Icon';
import { Btn, KCard, Badge, Chip, ClubKindIcon, Empty, Field, Modal } from '../../components/primitives';

const STATUS_LABELS = {
  active:  { tone: 'success', label: 'Faol' },
  demo:    { tone: 'info',    label: 'Demo' },
  expired: { tone: 'danger',  label: "To'lov kechikkan" },
  blocked: { tone: 'warn',    label: 'Bloklangan' },
};

export default function Clubs() {
  const [clubs, setClubs] = useState([]);
  const [regions, setRegions] = useState([]);
  const [services, setServices] = useState([]);
  const [tariffs, setTariffs] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [kindFilter, setKindFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [editing, setEditing] = useState(null);
  const [credentials, setCredentials] = useState(null);

  const load = async () => {
    setLoading(true);
    const [c, r, s, t] = await Promise.all([
      api.get('/fitos/clubs').catch(() => ({ data: [] })),
      api.get('/fitos/regions').catch(() => ({ data: [] })),
      api.get('/fitos/services').catch(() => ({ data: [] })),
      api.get('/fitos/tariffs').catch(() => ({ data: [] })),
    ]);
    setClubs(c.data || []);
    setRegions(r.data || []);
    setServices(s.data || []);
    setTariffs(t.data || []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    return clubs.filter(c => {
      if (statusFilter && c.status !== statusFilter) return false;
      if (kindFilter && (c.serviceType?._id || c.serviceType) !== kindFilter) return false;
      if (search) {
        const q = search.toLowerCase();
        return (c.name || '').toLowerCase().includes(q) || (c.director || '').toLowerCase().includes(q) || (c.phone || '').includes(q);
      }
      return true;
    });
  }, [clubs, statusFilter, kindFilter, search]);

  const blank = () => ({
    region: '', district: '', serviceType: '', name: '', director: '', phone: '', phoneAlt: '',
    tariff: '', branches: [{ name: '' }], status: 'demo', paymentPeriod: 'demo',
    demoUntil: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
  });

  const save = async (data) => {
    try {
      if (editing) {
        await api.put(`/fitos/clubs/${editing._id}`, data);
        toast.success('Yangilandi');
        setModal(null); setEditing(null);
        load();
      } else {
        const res = await api.post('/fitos/clubs', data);
        const created = res.data?.club || res.data;
        const creds = res.data?.credentials;
        toast.success('Yaratildi');
        setModal(null);
        load();
        if (creds) setCredentials({ clubName: created?.name || data.name, login: creds.login, password: creds.password });
      }
    } catch (e) { toast.error(e.response?.data?.message || 'Xato'); }
  };

  const block = async (c) => { await api.post(`/fitos/clubs/${c._id}/block`); toast.success('Bloklandi'); load(); };
  const unblock = async (c) => { await api.post(`/fitos/clubs/${c._id}/unblock`); toast.success('Aktiv'); load(); };
  const remove = async (c) => {
    if (!confirm(`"${c.name}" klubini o'chirasizmi? Bog'liq foydalanuvchi va ma'lumotlar ham o'chiriladi.`)) return;
    await api.delete(`/fitos/clubs/${c._id}`); toast.success("O'chirildi"); load();
  };

  const editRow = (c) => {
    setEditing(c);
    setModal({
      ...blank(),
      ...c,
      region:      c.region?._id || c.region || '',
      serviceType: c.serviceType?._id || c.serviceType || '',
      tariff:      c.tariff?._id || c.tariff || '',
      district:    c.district || '',
      branches:    c.branches?.length ? c.branches : [{ name: '' }],
      demoUntil:   c.demoUntil ? new Date(c.demoUntil).toISOString().slice(0, 10) : '',
    });
  };

  const kindCounts = services.map(s => ({
    s, n: clubs.filter(c => (c.serviceType?._id || c.serviceType) === s._id).length,
  }));

  const statusBadge = (st) => {
    const m = STATUS_LABELS[st] || { tone: 'default', label: st };
    return <Badge tone={m.tone} dot>{m.label}</Badge>;
  };

  return (
    <Page
      crumbs={['KiGo', 'Mijoz clublar']}
      title="Mijoz clublar"
      subtitle={`${clubs.length} ta club · ${regions.length} viloyatda`}
      actions={
        <>
          <Btn icon="download" size="sm">Eksport</Btn>
          <Btn variant="primary" icon="plus" size="sm" onClick={() => { setEditing(null); setModal(blank()); }}>Yangi club</Btn>
        </>
      }
    >
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <div className="kg-search" style={{ marginLeft: 0, width: 320 }}>
          <Icon name="search" size={14} />
          <input placeholder="Club nomi, egasi yoki telefon" value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="kg-select" style={{ height: 30, fontSize: 12, width: 'auto' }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">Holat: Hammasi</option>
          <option value="active">Faol</option>
          <option value="demo">Demo</option>
          <option value="expired">Tugagan</option>
          <option value="blocked">Bloklangan</option>
        </select>
      </div>

      <div style={{ display: 'flex', gap: 6, marginBottom: 14, flexWrap: 'wrap' }}>
        <Chip on={!kindFilter} onClick={() => setKindFilter('')}>
          <Icon name="building" size={12} /> Hammasi <span style={{ marginLeft: 4, color: 'var(--muted)' }}>{clubs.length}</span>
        </Chip>
        {kindCounts.map(({ s, n }) => (
          <Chip key={s._id} on={kindFilter === s._id} onClick={() => setKindFilter(kindFilter === s._id ? '' : s._id)}>
            <Icon name={s.icon || 'home'} size={12} /> {s.name} <span style={{ marginLeft: 4, color: 'var(--muted)' }}>{n}</span>
          </Chip>
        ))}
      </div>

      {loading ? (
        <KCard><div style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>Yuklanmoqda...</div></KCard>
      ) : filtered.length === 0 ? (
        <KCard>
          <Empty
            icon="building"
            title="Clublar topilmadi"
            desc={search ? "Qidiruv bo'yicha hech narsa topilmadi" : "Birinchi clubni qo'shing"}
            actions={!search && <Btn variant="primary" icon="plus" onClick={() => { setEditing(null); setModal(blank()); }}>Birinchi clubni qo'shish</Btn>}
          />
        </KCard>
      ) : (
        <KCard noBody>
          <table className="kg-table">
            <thead>
              <tr>
                <th>Club</th>
                <th>Viloyat / Tuman</th>
                <th>Tarif</th>
                <th>Egasi</th>
                <th>Telefon</th>
                <th>Filiallar</th>
                <th>Holat</th>
                <th style={{ width: 110 }}></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((c, i) => (
                <tr key={c._id} onClick={() => editRow(c)} style={{ cursor: 'pointer' }}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <ClubKindIcon kind={kindOf(c)} />
                      <div>
                        <div style={{ fontWeight: 600 }}>{c.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--muted)', fontFamily: 'var(--font-mono)' }}>CLB-{String(i + 1).padStart(4, '0')}</div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: 12.5 }}>{c.region?.name || '—'}</div>
                    <div style={{ fontSize: 11.5, color: 'var(--muted)' }}>{c.districtName || '—'}</div>
                  </td>
                  <td>{c.tariff?.name ? <Badge tone={c.tariff.color ? undefined : 'default'} style={c.tariff.color ? { background: c.tariff.color + '20', color: c.tariff.color, borderColor: 'transparent' } : undefined}>{c.tariff.name}</Badge> : '—'}</td>
                  <td className="muted">{c.director}</td>
                  <td className="muted" style={{ fontFamily: 'var(--font-mono)', fontSize: 12 }}>{c.phone}</td>
                  <td className="num right">{c.branches?.length || 0}</td>
                  <td>{statusBadge(c.status)}</td>
                  <td onClick={e => e.stopPropagation()}>
                    <div className="row-actions">
                      <div className="ia" title="Tahrirlash" onClick={() => editRow(c)}><Icon name="edit" /></div>
                      {c.status === 'blocked'
                        ? <div className="ia" title="Aktiv qilish" onClick={() => unblock(c)}><Icon name="check" /></div>
                        : <div className="ia" title="Bloklash" onClick={() => block(c)}><Icon name="lock" /></div>}
                      <div className="ia" title="O'chirish" onClick={() => remove(c)}><Icon name="trash" /></div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </KCard>
      )}

      {modal && (
        <ClubModal
          initial={modal} editing={!!editing} regions={regions} services={services} tariffs={tariffs}
          onClose={() => { setModal(null); setEditing(null); }} onSave={save}
        />
      )}
      {credentials && <CredentialsModal data={credentials} onClose={() => setCredentials(null)} />}
    </Page>
  );
}

function kindOf(c) {
  const n = (c.serviceType?.name || '').toLowerCase();
  if (n.includes('play') || n.includes('game') || n.includes('ps')) return 'ps';
  if (n.includes('tennis')) return 'tennis';
  if (n.includes('bilyard') || n.includes('billiard') || n.includes('pool')) return 'billiard';
  if (n.includes('fitness')) return 'fitness';
  return 'other';
}

function ClubModal({ initial, editing, regions, services, tariffs, onClose, onSave }) {
  const [f, setF] = useState(initial);
  const region = regions.find(r => r._id === f.region);
  const districts = region?.districts || [];
  const tariff = tariffs.find(t => t._id === f.tariff);
  const maxBranches = tariff?.limits?.branches || 1;

  useEffect(() => {
    if (f.district && !districts.find(d => d._id === f.district)) {
      setF(p => ({ ...p, district: '' }));
    }
    // eslint-disable-next-line
  }, [f.region]);

  useEffect(() => {
    setF(p => {
      const arr = [...(p.branches || [])];
      while (arr.length < 1) arr.push({ name: '' });
      while (arr.length > maxBranches) arr.pop();
      return { ...p, branches: arr };
    });
    // eslint-disable-next-line
  }, [f.tariff]);

  const submit = () => {
    if (!f.region || !f.district || !f.serviceType || !f.name?.trim() || !f.director?.trim() || !f.phone?.trim() || !f.tariff) {
      return toast.error('Majburiy maydonlarni to\'ldiring');
    }
    onSave({ ...f, branches: f.branches.filter(b => b.name?.trim()) });
  };

  return (
    <Modal
      open
      title={editing ? 'Clubni tahrirlash' : "Yangi club qo'shish"}
      sub="Club ma'lumotlari, joylashuv va tarif"
      onClose={onClose}
      width={620}
      footer={<>
        <Btn variant="ghost" size="sm" onClick={onClose}>Bekor qilish</Btn>
        <Btn variant="primary" size="sm" icon="check" onClick={submit}>{editing ? 'Saqlash' : 'Yaratish'}</Btn>
      </>}
    >
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Field label="Viloyat" required>
          <select className="kg-select" value={f.region} onChange={e => setF({ ...f, region: e.target.value })}>
            <option value="">Tanlang...</option>
            {regions.map(r => <option key={r._id} value={r._id}>{r.name}</option>)}
          </select>
        </Field>
        <Field label="Tuman / shahar" required>
          <select className="kg-select" value={f.district} onChange={e => setF({ ...f, district: e.target.value })} disabled={!f.region}>
            <option value="">{f.region ? 'Tanlang...' : 'Avval viloyat'}</option>
            {districts.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
          </select>
        </Field>
        <Field label="Xizmat turi" required>
          <select className="kg-select" value={f.serviceType} onChange={e => setF({ ...f, serviceType: e.target.value })}>
            <option value="">Tanlang...</option>
            {services.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
          </select>
        </Field>
        <Field label="Tarif" required>
          <select className="kg-select" value={f.tariff} onChange={e => setF({ ...f, tariff: e.target.value })}>
            <option value="">Tanlang...</option>
            {tariffs.filter(t => t.isActive).map(t => <option key={t._id} value={t._id}>{t.name} — {(t.price || 0).toLocaleString()} so'm</option>)}
          </select>
        </Field>
        <Field label="Club nomi" required style={{ gridColumn: 'span 2' }}>
          <input className="kg-input" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="GameZone Chilonzor" />
        </Field>
        <Field label="Egasining FIO" required>
          <input className="kg-input" value={f.director} onChange={e => setF({ ...f, director: e.target.value })} />
        </Field>
        <Field label="Telefon" required>
          <input className="kg-input" value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} placeholder="+998 90 234 56 78" style={{ fontFamily: 'var(--font-mono)' }} />
        </Field>
        <Field label="Holat">
          <select className="kg-select" value={f.status} onChange={e => setF({ ...f, status: e.target.value })}>
            <option value="demo">Demo</option>
            <option value="active">Faol</option>
            <option value="blocked">Bloklangan</option>
            <option value="expired">Tugagan</option>
          </select>
        </Field>
        <Field label="To'lov davri">
          <select className="kg-select" value={f.paymentPeriod} onChange={e => setF({ ...f, paymentPeriod: e.target.value })}>
            <option value="demo">Demo</option>
            <option value="1m">1 oy</option>
            <option value="3m">3 oy</option>
            <option value="6m">6 oy</option>
            <option value="12m">12 oy</option>
            <option value="one-time">Bir martalik</option>
          </select>
        </Field>
        <Field label={`Filiallar (${f.branches.length}/${maxBranches})`} style={{ gridColumn: 'span 2' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {f.branches.map((b, i) => (
              <div key={i} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                <span style={{ fontSize: 11, color: 'var(--muted)', width: 18 }}>#{i + 1}</span>
                <input className="kg-input" value={b.name} placeholder={`Filial ${i + 1}`} onChange={e => {
                  const arr = [...f.branches]; arr[i] = { ...arr[i], name: e.target.value }; setF({ ...f, branches: arr });
                }} />
                {f.branches.length > 1 && (
                  <Icon name="trash" size={14} style={{ cursor: 'pointer', color: 'var(--muted)' }} onClick={() => setF({ ...f, branches: f.branches.filter((_, x) => x !== i) })} />
                )}
              </div>
            ))}
            {f.branches.length < maxBranches && (
              <Btn size="sm" icon="plus" onClick={() => setF({ ...f, branches: [...f.branches, { name: '' }] })}>Filial qo'shish</Btn>
            )}
          </div>
        </Field>
      </div>
    </Modal>
  );
}

function CredentialsModal({ data, onClose }) {
  const copy = (text) => { navigator.clipboard.writeText(text); toast.success('Nusxalandi'); };
  return (
    <Modal
      open
      title="Klub admini uchun login ma'lumotlari"
      sub={data.clubName}
      onClose={onClose}
      footer={<>
        <Btn variant="ghost" size="sm" onClick={() => copy(`Login: ${data.login}\nParol: ${data.password}`)}>Nusxalash</Btn>
        <Btn variant="primary" size="sm" onClick={onClose}>Tushundim</Btn>
      </>}
    >
      <div style={{ padding: 14, background: 'var(--warn-soft)', borderRadius: 8, fontSize: 12, color: 'var(--warn)', marginBottom: 8 }}>
        <Icon name="alert" size={14} style={{ verticalAlign: 'middle', marginRight: 6 }} />
        <b>Parol faqat shu yerda ko'rsatiladi.</b> Klub raxbariga yetkazing va nusxalab oling.
      </div>
      <Field label="Login">
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="kg-input" value={data.login} readOnly style={{ fontFamily: 'var(--font-mono)' }} />
          <Btn icon="copy" onClick={() => copy(data.login)} />
        </div>
      </Field>
      <Field label="Parol">
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="kg-input" value={data.password} readOnly style={{ fontFamily: 'var(--font-mono)' }} />
          <Btn icon="copy" onClick={() => copy(data.password)} />
        </div>
      </Field>
    </Modal>
  );
}
