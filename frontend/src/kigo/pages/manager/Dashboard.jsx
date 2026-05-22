import React, { useEffect, useState } from 'react';
import api from '../../../utils/api';
import { useAuth } from '../../../context/AuthContext';
import { useSmena } from '../../../context/SmenaContext';
import { Page } from '../../components/Shell';
import Icon from '../../components/Icon';
import { Btn, KCard, KPI, Badge, Empty } from '../../components/primitives';
import toast from 'react-hot-toast';

export default function ManagerDashboard() {
  const { user } = useAuth();
  const { currentSmena, openSmena, closeSmena, canClose } = useSmena();
  const [sales, setSales] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    (async () => {
      const [s, a, c] = await Promise.all([
        api.get('/sales').catch(() => ({ data: [] })),
        api.get('/attendance').catch(() => ({ data: [] })),
        api.get('/customers').catch(() => ({ data: [] })),
      ]);
      setSales(s.data || []);
      setAttendance(a.data || []);
      setCustomers(c.data || []);
    })();
  }, []);

  const today = new Date();
  const todaySales = sales.filter(s => new Date(s.createdAt || 0).toDateString() === today.toDateString());
  const todayAttend = attendance.filter(a => new Date(a.time || a.createdAt || 0).toDateString() === today.toDateString());
  const todayRevenue = todaySales.reduce((a, s) => a + (s.total || 0), 0);
  const cashSales = todaySales.filter(s => s.paymentMethod === 'cash').reduce((a, s) => a + (s.total || 0), 0);
  const cardSales = todaySales.filter(s => s.paymentMethod === 'card').reduce((a, s) => a + (s.total || 0), 0);

  return (
    <Page
      crumbs={['KiGo', user?.club?.name || 'Club', 'Bugun']}
      title="Bugungi panel"
      subtitle={today.toLocaleDateString('uz-UZ', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
      actions={
        <>
          <Btn icon="qr" size="sm" to="/m/scan">QR skaner</Btn>
          <Btn variant="primary" icon="cart" size="sm" to="/m/kassa">Kassaga</Btn>
        </>
      }
    >
      {/* Smena status banner */}
      <KCard className={currentSmena ? '' : ''} style={{ marginBottom: 14, borderColor: currentSmena ? 'var(--accent)' : 'var(--warn)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 10,
            background: currentSmena ? 'var(--accent-soft)' : 'var(--warn-soft)',
            color: currentSmena ? 'var(--accent-hover)' : 'var(--warn)',
            display: 'grid', placeItems: 'center',
          }}>
            <Icon name={currentSmena ? 'check' : 'clock'} size={22} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>
              {currentSmena ? `Smena ochiq · ${currentSmena.openedBy?.name || ''}` : 'Smena yopiq'}
            </div>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>
              {currentSmena
                ? `Boshlandi: ${new Date(currentSmena.openedAt).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}`
                : 'Ishni boshlash uchun smenani oching'}
            </div>
          </div>
          {currentSmena
            ? <Btn variant="danger" size="sm" disabled={!canClose} onClick={async () => { try { await closeSmena(); toast.success('Yopildi'); } catch { toast.error('Xato'); } }}>Yopish</Btn>
            : <Btn variant="primary" size="sm" onClick={async () => { try { await openSmena(); toast.success('Ochildi'); } catch { toast.error('Xato'); } }}>Smenani ochish</Btn>}
        </div>
      </KCard>

      <div className="kpi-grid">
        <KPI icon="wallet" label="Bugun tushum" value={Math.round(todayRevenue / 1000).toLocaleString()} currency="ming so'm" delta={`${todaySales.length}`} deltaMuted="savdo" />
        <KPI icon="user" label="Tashriflar" value={todayAttend.length} delta={`${customers.length}`} deltaMuted="mijoz" />
        <KPI icon="wallet" label="Naqd" value={Math.round(cashSales / 1000).toLocaleString()} currency="ming" delta="bugun" deltaMuted="" />
        <KPI icon="tag" label="Karta" value={Math.round(cardSales / 1000).toLocaleString()} currency="ming" delta="bugun" deltaMuted="" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <KCard title="So'nggi tashriflar" sub={`${todayAttend.length} ta bugun`} noBody>
          {todayAttend.length === 0 ? (
            <Empty icon="user" title="Tashriflar yo'q" desc="Bugun hech kim kelmagan" />
          ) : (
            <table className="kg-table">
              <thead><tr><th>Vaqt</th><th>Mijoz</th><th>Manba</th></tr></thead>
              <tbody>
                {todayAttend.slice(0, 8).map((a, i) => (
                  <tr key={i}>
                    <td className="num">{new Date(a.time || a.createdAt).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}</td>
                    <td className="cell-strong">{a.customer?.name || '—'} {a.customer?.surname || ''}</td>
                    <td><Badge tone={a.source === 'qr' ? 'info' : 'default'}>{a.source === 'qr' ? 'QR' : 'Qo\'lda'}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </KCard>

        <KCard title="So'nggi savdolar" sub={`${todaySales.length} ta bugun`} noBody>
          {todaySales.length === 0 ? (
            <Empty icon="cart" title="Savdolar yo'q" desc="Bugun savdo qilinmagan" />
          ) : (
            <table className="kg-table">
              <thead><tr><th>Vaqt</th><th>Mijoz</th><th className="right">Summa</th></tr></thead>
              <tbody>
                {todaySales.slice(0, 8).map(s => (
                  <tr key={s._id}>
                    <td className="num">{new Date(s.createdAt).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}</td>
                    <td className="cell-strong">{s.customer?.name || '—'} {s.customer?.surname || ''}</td>
                    <td className="num right">{(s.total || 0).toLocaleString()} so'm</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </KCard>
      </div>
    </Page>
  );
}
