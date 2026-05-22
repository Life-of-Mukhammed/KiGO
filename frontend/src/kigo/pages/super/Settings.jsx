import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../../utils/api';
import { Page } from '../../components/Shell';
import Icon from '../../components/Icon';
import { Btn, KCard, Field, Toggle, Modal, Badge } from '../../components/primitives';

export default function Settings() {
  const [tab, setTab] = useState('general');
  const [services, setServices] = useState([]);
  const [showService, setShowService] = useState(null);

  useEffect(() => { api.get('/fitos/services').then(r => setServices(r.data || [])).catch(() => {}); }, []);

  const SECTIONS = [
    { i: 'settings', l: 'Umumiy', id: 'general' },
    { i: 'layers', l: 'Xizmat turlari', id: 'services' },
    { i: 'shield', l: 'Xavfsizlik', id: 'security' },
    { i: 'bell', l: 'Notifikatsiyalar', id: 'notifs' },
    { i: 'wallet', l: "To'lov tizimlari", id: 'payments' },
    { i: 'globe', l: 'Til va format', id: 'locale' },
    { i: 'zap', l: 'API kalitlar', id: 'api' },
  ];

  const saveService = async (data) => {
    try {
      if (showService?._id) await api.put(`/fitos/services/${showService._id}`, data);
      else await api.post('/fitos/services', data);
      toast.success('Saqlandi');
      const r = await api.get('/fitos/services');
      setServices(r.data || []); setShowService(null);
    } catch (e) { toast.error(e.response?.data?.message || 'Xato'); }
  };
  const removeService = async (s) => {
    if (!confirm("Xizmatni o'chirasizmi?")) return;
    await api.delete(`/fitos/services/${s._id}`); toast.success("O'chirildi");
    const r = await api.get('/fitos/services'); setServices(r.data || []);
  };

  return (
    <Page
      crumbs={['KiGo', 'Sozlamalar']}
      title="Sozlamalar"
      subtitle="Tizim parametrlari va integratsiyalar"
    >
      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 20 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {SECTIONS.map((it) => (
            <div
              key={it.id}
              onClick={() => setTab(it.id)}
              style={{
                padding: '10px 12px', borderRadius: 8,
                display: 'flex', alignItems: 'center', gap: 10,
                background: tab === it.id ? 'var(--accent-soft-2)' : 'transparent',
                color: tab === it.id ? 'var(--accent-hover)' : 'var(--text-mid)',
                fontWeight: tab === it.id ? 600 : 500, fontSize: 13, cursor: 'pointer',
              }}
            >
              <Icon name={it.i} size={14} />
              {it.l}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {tab === 'general' && (
            <>
              <KCard title="Tashkilot ma'lumotlari" sub="CRM tizimining asosiy ma'lumotlari">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, rowGap: 16 }}>
                  <Field label="Tashkilot nomi"><input className="kg-input" defaultValue="KiGo CRM MChJ" /></Field>
                  <Field label="STIR / INN"><input className="kg-input" defaultValue="307 891 234" style={{ fontFamily: 'var(--font-mono)' }} /></Field>
                  <Field label="Bosh ofis manzili"><input className="kg-input" defaultValue="Toshkent sh., Mustaqillik 12" /></Field>
                  <Field label="Aloqa telefoni"><input className="kg-input" defaultValue="+998 71 200 12 34" style={{ fontFamily: 'var(--font-mono)' }} /></Field>
                  <Field label="Admin email"><input className="kg-input" defaultValue="admin@kigo.uz" /></Field>
                  <Field label="Qo'llab-quvvatlash"><input className="kg-input" defaultValue="support@kigo.uz" /></Field>
                </div>
              </KCard>

              <KCard title="Tarmoq parametrlari">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, rowGap: 16 }}>
                  <Field label="Pul birligi"><select className="kg-select" defaultValue="uzs"><option value="uzs">UZS — O'zbek so'mi</option></select></Field>
                  <Field label="Hisobot davri"><select className="kg-select"><option>Oylik</option><option>Choraklik</option></select></Field>
                  <Field label="To'lov ogohlantirish (kun)"><input className="kg-input" defaultValue="7" style={{ fontFamily: 'var(--font-mono)' }} /></Field>
                  <Field label="Bloklash muddati (kun)"><input className="kg-input" defaultValue="14" style={{ fontFamily: 'var(--font-mono)' }} /></Field>
                </div>
              </KCard>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <Btn variant="ghost" size="sm">Bekor qilish</Btn>
                <Btn variant="primary" size="sm" icon="check">O'zgarishlarni saqlash</Btn>
              </div>
            </>
          )}

          {tab === 'services' && (
            <KCard
              title="Xizmat turlari"
              sub={`${services.length} ta turi (PS, Bilyard, Fitness…)`}
              actions={<Btn variant="primary" size="sm" icon="plus" onClick={() => setShowService({ name: '', icon: 'home', description: '' })}>Yangi</Btn>}
              noBody
            >
              <table className="kg-table">
                <thead>
                  <tr><th>Xizmat</th><th>Belgi</th><th>Tavsif</th><th style={{ width: 80 }}></th></tr>
                </thead>
                <tbody>
                  {services.length === 0 ? (
                    <tr><td colSpan={4} style={{ padding: 30, textAlign: 'center', color: 'var(--muted)' }}>Xizmat turlari yo'q</td></tr>
                  ) : services.map(s => (
                    <tr key={s._id}>
                      <td className="cell-strong">{s.name}</td>
                      <td><Badge>{s.icon}</Badge></td>
                      <td className="muted">{s.description || '—'}</td>
                      <td>
                        <div className="row-actions">
                          <div className="ia" onClick={() => setShowService(s)}><Icon name="edit" /></div>
                          <div className="ia" onClick={() => removeService(s)}><Icon name="trash" /></div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </KCard>
          )}

          {(tab !== 'general' && tab !== 'services') && (
            <KCard title={SECTIONS.find(s => s.id === tab)?.l} sub="Bu bo'lim hali to'liq tayyor emas">
              <div style={{ padding: 30, textAlign: 'center', color: 'var(--muted)' }}>
                <Icon name="info" size={32} style={{ marginBottom: 10 }} />
                <div>Yaqin orada bu yerga to'liq sozlamalar qo'shiladi.</div>
              </div>
            </KCard>
          )}
        </div>
      </div>

      {showService && (
        <Modal
          open
          title={showService._id ? 'Xizmatni tahrirlash' : 'Yangi xizmat'}
          onClose={() => setShowService(null)}
          footer={<>
            <Btn variant="ghost" size="sm" onClick={() => setShowService(null)}>Bekor qilish</Btn>
            <Btn variant="primary" size="sm" icon="check" onClick={() => {
              if (!showService.name?.trim()) return toast.error('Nom kerak');
              saveService({ name: showService.name, icon: showService.icon, description: showService.description });
            }}>Saqlash</Btn>
          </>}
        >
          <Field label="Nom" required><input className="kg-input" value={showService.name} onChange={e => setShowService({ ...showService, name: e.target.value })} /></Field>
          <Field label="Belgi (icon)" hint="gamepad, tennis, billiard, fitness, home...">
            <input className="kg-input" value={showService.icon || ''} onChange={e => setShowService({ ...showService, icon: e.target.value })} />
          </Field>
          <Field label="Tavsif"><input className="kg-input" value={showService.description || ''} onChange={e => setShowService({ ...showService, description: e.target.value })} /></Field>
        </Modal>
      )}
    </Page>
  );
}
