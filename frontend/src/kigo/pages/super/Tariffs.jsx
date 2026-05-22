import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../../utils/api';
import { Page } from '../../components/Shell';
import Icon from '../../components/Icon';
import { Btn, KCard, Badge, Field, Modal, KPI, Empty } from '../../components/primitives';

const FEATURE_LABELS = {
  inventory: 'Ombor', reports3Months: '3 oylik hisobot', reportsUnlimited: 'Cheksiz hisobot',
  debt: 'Qarz', camera: 'Kamera', scanner: 'Skaner', bar: 'Bar', sms: 'SMS', telegram: 'Telegram',
};

export default function Tariffs() {
  const [tariffs, setTariffs] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [editing, setEditing] = useState(null);
  const [showNew, setShowNew] = useState(false);

  const load = async () => {
    const [t, c] = await Promise.all([
      api.get('/fitos/tariffs').catch(() => ({ data: [] })),
      api.get('/fitos/clubs').catch(() => ({ data: [] })),
    ]);
    setTariffs(t.data || []);
    setClubs(c.data || []);
  };
  useEffect(() => { load(); }, []);

  const countFor = (tid) => clubs.filter(c => (c.tariff?._id || c.tariff) === tid).length;
  const remove = async (t) => {
    if (!confirm(`"${t.name}" tarifini o'chirasizmi?`)) return;
    await api.delete(`/fitos/tariffs/${t._id}`); toast.success("O'chirildi"); load();
  };
  const save = async (data) => {
    try {
      if (editing) await api.put(`/fitos/tariffs/${editing._id}`, data);
      else await api.post('/fitos/tariffs', data);
      toast.success('Saqlandi'); setEditing(null); setShowNew(false); load();
    } catch (e) { toast.error(e.response?.data?.message || 'Xato'); }
  };

  const totalAssigned = tariffs.reduce((a, t) => a + countFor(t._id), 0);

  const sorted = [...tariffs].sort((a, b) => (a.price || 0) - (b.price || 0));
  const mostPopular = sorted.reduce((best, t) => (countFor(t._id) > (best ? countFor(best._id) : 0) ? t : best), null);

  return (
    <Page
      crumbs={['KiGo', 'Tariflar']}
      title="Tariflar"
      subtitle={`${tariffs.length} ta tarif darajasi · ${totalAssigned} club biriktirilgan`}
      actions={
        <Btn variant="primary" icon="plus" size="sm" onClick={() => { setEditing(null); setShowNew(true); }}>Yangi tarif</Btn>
      }
    >
      {tariffs.length === 0 ? (
        <KCard>
          <Empty
            icon="layers"
            title="Tariflar yo'q"
            desc="Tariflar yaratish orqali clublarni daraja bo'yicha taqsimlang"
            actions={<Btn variant="primary" icon="plus" onClick={() => setShowNew(true)}>Birinchi tarif</Btn>}
          />
        </KCard>
      ) : (
        <>
          <div className="kpi-grid" style={{ gridTemplateColumns: `repeat(${Math.min(tariffs.length, 4)}, 1fr)`, marginBottom: 20 }}>
            {sorted.slice(0, 4).map(t => {
              const n = countFor(t._id);
              const isPop = mostPopular && t._id === mostPopular._id && n > 0;
              return (
                <div key={t._id} className="kpi" style={isPop ? { borderColor: t.color || 'var(--accent)', boxShadow: `0 0 0 3px ${(t.color || '#22c55e') + '20'}` } : { borderColor: t.color || undefined }}>
                  <div className="lbl" style={isPop ? { color: t.color || 'var(--accent-hover)' } : {}}>
                    {t.name} · {(t.price || 0).toLocaleString()} so'm {isPop && <Badge tone="success">Eng mashhur</Badge>}
                  </div>
                  <div className="val">{n}<span className="cur"> club</span></div>
                  <div className="delta"><span className="muted">{totalAssigned ? Math.round((n / totalAssigned) * 100) : 0}% ulush · {((t.price || 0) * n / 1000000).toFixed(1)} mln so'm/oy</span></div>
                </div>
              );
            })}
          </div>

          <div className="three-col" style={{ marginBottom: 24 }}>
            {sorted.map(t => {
              const n = countFor(t._id);
              const isPop = mostPopular && t._id === mostPopular._id && n > 0;
              return (
                <div key={t._id} className={`tariff-card ${isPop ? 'popular' : ''}`} style={t.color && !isPop ? { borderColor: t.color + '40' } : undefined}>
                  {isPop && <span className="pop" style={t.color ? { background: t.color } : undefined}>Eng mashhur</span>}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h4 style={isPop ? { color: t.color || 'var(--accent-hover)' } : undefined}>{t.name}</h4>
                      <div className="price">{(t.price || 0).toLocaleString()}<span className="cur">so'm</span><span className="per">/oy</span></div>
                      {t.description && <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 4 }}>{t.description}</div>}
                    </div>
                    <div className="row-actions">
                      <div className="ia" title="Tahrirlash" onClick={() => { setEditing(t); setShowNew(true); }}><Icon name="edit" /></div>
                      <div className="ia" title="O'chirish" onClick={() => remove(t)}><Icon name="trash" /></div>
                    </div>
                  </div>
                  <ul>
                    <li><Icon name="check" />{t.limits?.branches || 1} filial</li>
                    <li><Icon name="check" />{t.limits?.customers || 100} mijozgacha</li>
                    <li><Icon name="check" />{t.limits?.employees || 1} xodim</li>
                    <li><Icon name="check" />{t.limits?.admins || 1} admin</li>
                    {Object.entries(t.features || {}).map(([k, v]) => v && FEATURE_LABELS[k] ? (
                      <li key={k}><Icon name="check" />{FEATURE_LABELS[k]}</li>
                    ) : null)}
                  </ul>
                  <div style={{ paddingTop: 12, borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                    <span className="muted">Biriktirilgan</span>
                    <span style={{ fontWeight: 600 }}>{n} club</span>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {showNew && <TariffModal initial={editing} onClose={() => { setEditing(null); setShowNew(false); }} onSave={save} />}
    </Page>
  );
}

function TariffModal({ initial, onClose, onSave }) {
  const [f, setF] = useState(initial || {
    name: '', price: 0, description: '', color: '#16A34A', isActive: true,
    limits: { branches: 1, employees: 1, customers: 100, admins: 1 },
    features: { inventory: false, reports3Months: false, reportsUnlimited: false, debt: false, camera: false, scanner: false, bar: false, sms: false, telegram: false },
  });

  return (
    <Modal
      open
      title={initial ? 'Tarifni tahrirlash' : 'Yangi tarif yaratish'}
      sub="To'lov summasi va imkoniyatlar"
      onClose={onClose}
      width={620}
      footer={<>
        <Btn variant="ghost" size="sm" onClick={onClose}>Bekor qilish</Btn>
        <Btn variant="primary" size="sm" icon="check" onClick={() => {
          if (!f.name?.trim()) return toast.error('Tarif nomini kiriting');
          onSave({ ...f, price: Number(f.price) || 0 });
        }}>Saqlash</Btn>
      </>}
    >
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Field label="Tarif nomi" required>
          <input className="kg-input" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="Standart" />
        </Field>
        <Field label="Rang">
          <input className="kg-input" type="color" value={f.color || '#16A34A'} onChange={e => setF({ ...f, color: e.target.value })} style={{ padding: 4 }} />
        </Field>
        <Field label="Oylik narx (so'm)" required style={{ gridColumn: 'span 2' }}>
          <input className="kg-input" type="number" value={f.price || 0} onChange={e => setF({ ...f, price: e.target.value })} style={{ fontFamily: 'var(--font-mono)' }} />
        </Field>
        <Field label="Qisqacha tavsif" style={{ gridColumn: 'span 2' }}>
          <input className="kg-input" value={f.description || ''} onChange={e => setF({ ...f, description: e.target.value })} placeholder="Aksariyat clublar uchun" />
        </Field>
        <Field label="Filiallar"><input className="kg-input" type="number" value={f.limits?.branches || 1} onChange={e => setF({ ...f, limits: { ...f.limits, branches: Number(e.target.value) } })} /></Field>
        <Field label="Mijozlar"><input className="kg-input" type="number" value={f.limits?.customers || 100} onChange={e => setF({ ...f, limits: { ...f.limits, customers: Number(e.target.value) } })} /></Field>
        <Field label="Xodimlar"><input className="kg-input" type="number" value={f.limits?.employees || 1} onChange={e => setF({ ...f, limits: { ...f.limits, employees: Number(e.target.value) } })} /></Field>
        <Field label="Adminlar"><input className="kg-input" type="number" value={f.limits?.admins || 1} onChange={e => setF({ ...f, limits: { ...f.limits, admins: Number(e.target.value) } })} /></Field>
        <Field label="Imkoniyatlar" style={{ gridColumn: 'span 2' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
            {Object.entries(FEATURE_LABELS).map(([k, l]) => (
              <label key={k} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, padding: '6px 8px', border: '1px solid var(--border)', borderRadius: 6, cursor: 'pointer', background: f.features?.[k] ? 'var(--accent-soft-2)' : 'transparent' }}>
                <input type="checkbox" checked={!!f.features?.[k]} onChange={e => setF({ ...f, features: { ...f.features, [k]: e.target.checked } })} />
                {l}
              </label>
            ))}
          </div>
        </Field>
        <Field style={{ gridColumn: 'span 2' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}>
            <input type="checkbox" checked={f.isActive !== false} onChange={e => setF({ ...f, isActive: e.target.checked })} />
            Tarif faol (clublarga biriktirish mumkin)
          </label>
        </Field>
      </div>
    </Modal>
  );
}
