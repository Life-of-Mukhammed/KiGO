import React, { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../../../utils/api';
import { Page } from '../../components/Shell';
import Icon from '../../components/Icon';
import { Btn, KCard, Badge, KPI, BarChart, Modal, Field } from '../../components/primitives';

const PERIOD_LABEL = { 'one-time': 'Bir martalik', '1m': '1 oy', '3m': '3 oy', '6m': '6 oy', '12m': '12 oy', demo: 'Demo' };

export default function Finance() {
  const [payments, setPayments] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [tariffs, setTariffs] = useState([]);
  const [stats, setStats] = useState(null);
  const [showNew, setShowNew] = useState(false);

  const load = async () => {
    const [p, c, t, s] = await Promise.all([
      api.get('/fitos/payments').catch(() => ({ data: [] })),
      api.get('/fitos/clubs').catch(() => ({ data: [] })),
      api.get('/fitos/tariffs').catch(() => ({ data: [] })),
      api.get('/fitos/payments/stats').catch(() => ({ data: null })),
    ]);
    setPayments(p.data || []);
    setClubs(c.data || []);
    setTariffs(t.data || []);
    setStats(s.data);
  };
  useEffect(() => { load(); }, []);

  const now = new Date();
  const monthMs = 30 * 86400000;
  const thisMonth = payments.filter(p => new Date(p.paidAt || p.createdAt) > new Date(now.getTime() - monthMs));
  const totalMonth = thisMonth.reduce((a, p) => a + (p.amount || 0), 0);

  // Daily revenue for 30 days
  const dailyData = Array.from({ length: 30 }, (_, i) => {
    const day = new Date(now.getTime() - (29 - i) * 86400000);
    const sum = payments
      .filter(p => {
        const dt = new Date(p.paidAt || p.createdAt);
        return dt.getDate() === day.getDate() && dt.getMonth() === day.getMonth();
      })
      .reduce((a, p) => a + (p.amount || 0), 0);
    return Math.round(sum / 1000);
  });

  const overdue = clubs.filter(c => c.status === 'expired' || (c.paidUntil && new Date(c.paidUntil) < now && c.status !== 'demo'));

  const save = async (data) => {
    try {
      await api.post('/fitos/payments', data);
      toast.success("To'lov yaratildi");
      setShowNew(false); load();
    } catch (e) { toast.error(e.response?.data?.message || 'Xato'); }
  };

  const remove = async (p) => {
    if (!confirm("To'lovni o'chirasizmi?")) return;
    await api.delete(`/fitos/payments/${p._id}`); load(); toast.success("O'chirildi");
  };

  return (
    <Page
      crumbs={['KiGo', 'Moliya', "To'lovlar"]}
      title="Moliya / To'lovlar"
      subtitle={`Bu oy · ${thisMonth.length} ta to'lov · ${(totalMonth / 1000000).toFixed(1)} mln so'm`}
      actions={
        <>
          <Btn icon="download" size="sm">Excel</Btn>
          <Btn variant="primary" icon="plus" size="sm" onClick={() => setShowNew(true)}>Yangi to'lov</Btn>
        </>
      }
    >
      <div className="kpi-grid" style={{ marginBottom: 16 }}>
        <KPI icon="wallet" label="Bu oy tushum" value={`${(totalMonth / 1000000).toFixed(1)}`} currency="mln so'm" delta={`${thisMonth.length}`} deltaMuted="to'lov" />
        <KPI icon="check" label="Jami to'lovlar" value={payments.length} delta={`${(stats?.totalAmount / 1000000 || 0).toFixed(1)}`} deltaMuted="mln so'm" />
        <KPI icon="alert" label="Kechikkanlar" value={overdue.length} delta={overdue.length > 0 ? `${overdue.reduce((a, c) => a + ((c.tariff?.price || 0)), 0) / 1000000}` : '0'} deltaMuted="mln so'm" deltaDown={overdue.length > 0} />
        <KPI icon="building" label="To'lov qilgan clublar" value={new Set(payments.map(p => p.club?._id)).size} delta={`${clubs.length}`} deltaMuted="jami" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.6fr 1fr', gap: 16, marginBottom: 16 }}>
        <KCard title="Kunlik tushum" sub="Oxirgi 30 kun (ming so'mda)">
          <BarChart data={dailyData} labels={[]} height={140} />
        </KCard>
        <KCard title="Davr bo'yicha taqsimot">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {stats?.byPeriod?.map((b, i) => {
              const ratio = stats.totalAmount ? Math.round((b.amount / stats.totalAmount) * 100) : 0;
              return (
                <div key={i}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 6 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontWeight: 600 }}>
                      <span style={{ width: 8, height: 8, borderRadius: 999, background: '#16A34A' }} />
                      {PERIOD_LABEL[b._id] || b._id}
                    </span>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--muted)' }}>{b.count} ta · {ratio}%</span>
                  </div>
                  <div className="prg"><div className="fill" style={{ width: ratio + '%' }} /></div>
                </div>
              );
            }) || <div style={{ padding: 20, color: 'var(--muted)', textAlign: 'center' }}>Ma'lumot yo'q</div>}
          </div>
        </KCard>
      </div>

      <KCard noBody>
        <table className="kg-table">
          <thead>
            <tr>
              <th>Sana</th>
              <th>Club</th>
              <th>Tarif</th>
              <th>Davr</th>
              <th className="right">Summa</th>
              <th>Tugaydi</th>
              <th style={{ width: 50 }}></th>
            </tr>
          </thead>
          <tbody>
            {payments.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: 30, textAlign: 'center', color: 'var(--muted)' }}>Hozircha to'lovlar yo'q</td></tr>
            ) : payments.slice(0, 50).map(p => (
              <tr key={p._id}>
                <td className="num">{new Date(p.paidAt || p.createdAt).toLocaleDateString('uz-UZ')}</td>
                <td className="cell-strong">{p.club?.name || '—'}</td>
                <td>{p.tariff?.name ? <Badge>{p.tariff.name}</Badge> : '—'}</td>
                <td>{PERIOD_LABEL[p.period] || p.period}</td>
                <td className="num right cell-strong">{(p.amount || 0).toLocaleString()} so'm</td>
                <td className="muted" style={{ fontSize: 12 }}>{p.validUntil ? new Date(p.validUntil).toLocaleDateString('uz-UZ') : '—'}</td>
                <td><div className="row-actions"><div className="ia" onClick={() => remove(p)}><Icon name="trash" /></div></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </KCard>

      {showNew && <PaymentModal clubs={clubs} tariffs={tariffs} onClose={() => setShowNew(false)} onSave={save} />}
    </Page>
  );
}

function PaymentModal({ clubs, tariffs, onClose, onSave }) {
  const [f, setF] = useState({ club: '', tariff: '', period: '1m', amount: 0, note: '' });
  const submit = () => {
    if (!f.club || !f.amount) return toast.error('Club va summa');
    onSave({ ...f, amount: Number(f.amount) });
  };
  // Auto-fill amount when tariff selected
  const onPickTariff = (tid) => {
    const t = tariffs.find(x => x._id === tid);
    setF({ ...f, tariff: tid, amount: t?.price || f.amount });
  };
  return (
    <Modal
      open
      title="Yangi to'lov"
      sub="Club uchun davriy to'lovni ro'yxatlash"
      onClose={onClose}
      footer={<>
        <Btn variant="ghost" size="sm" onClick={onClose}>Bekor qilish</Btn>
        <Btn variant="primary" size="sm" icon="check" onClick={submit}>Saqlash</Btn>
      </>}
    >
      <Field label="Club" required>
        <select className="kg-select" value={f.club} onChange={e => setF({ ...f, club: e.target.value })}>
          <option value="">Tanlang...</option>
          {clubs.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
      </Field>
      <Field label="Tarif">
        <select className="kg-select" value={f.tariff} onChange={e => onPickTariff(e.target.value)}>
          <option value="">— Tanlang —</option>
          {tariffs.map(t => <option key={t._id} value={t._id}>{t.name} — {(t.price || 0).toLocaleString()} so'm</option>)}
        </select>
      </Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Field label="Davr">
          <select className="kg-select" value={f.period} onChange={e => setF({ ...f, period: e.target.value })}>
            <option value="1m">1 oy</option>
            <option value="3m">3 oy</option>
            <option value="6m">6 oy</option>
            <option value="12m">12 oy</option>
            <option value="one-time">Bir martalik</option>
          </select>
        </Field>
        <Field label="Summa (so'm)" required>
          <input className="kg-input" type="number" value={f.amount} onChange={e => setF({ ...f, amount: e.target.value })} style={{ fontFamily: 'var(--font-mono)' }} />
        </Field>
      </div>
      <Field label="Izoh">
        <input className="kg-input" value={f.note} onChange={e => setF({ ...f, note: e.target.value })} />
      </Field>
    </Modal>
  );
}
