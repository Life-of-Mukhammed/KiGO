import React, { useEffect, useState } from 'react';
import api from '../../../utils/api';
import { useAuth } from '../../../context/AuthContext';
import { Page } from '../../components/Shell';
import Icon from '../../components/Icon';
import { Btn, KCard, KPI, BarChart, Badge, Progress } from '../../components/primitives';

const MONTHS = ['Yan','Fev','Mar','Apr','May','Iyn','Iyl','Avg','Sen','Okt','Noy','Dek'];

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ customers: 0, tariffs: 0, products: 0, employees: 0, branches: 0 });
  const [sales, setSales] = useState([]);
  const [customers, setCustomers] = useState([]);

  useEffect(() => {
    (async () => {
      const [c, t, p, e, b, s] = await Promise.all([
        api.get('/customers').catch(() => ({ data: [] })),
        api.get('/tariffs').catch(() => ({ data: [] })),
        api.get('/products').catch(() => ({ data: [] })),
        api.get('/employees').catch(() => ({ data: [] })),
        api.get('/branches').catch(() => ({ data: [] })),
        api.get('/sales').catch(() => ({ data: [] })),
      ]);
      setStats({ customers: c.data?.length || 0, tariffs: t.data?.length || 0, products: p.data?.length || 0, employees: e.data?.length || 0, branches: b.data?.length || 0 });
      setCustomers(c.data || []);
      setSales(s.data || []);
    })();
  }, []);

  const now = new Date();
  const today = sales.filter(s => {
    const dt = new Date(s.createdAt || Date.now());
    return dt.toDateString() === now.toDateString();
  });
  const todayRevenue = today.reduce((a, s) => a + (s.total || 0), 0);

  // Monthly revenue
  const monthRevenue = Array.from({ length: 12 }, (_, i) => {
    const monthIdx = (now.getMonth() - 11 + i + 12) % 12;
    return { idx: monthIdx, label: MONTHS[monthIdx], total: 0 };
  });
  sales.forEach(s => {
    const dt = new Date(s.createdAt || Date.now());
    const monthsAgo = (now.getFullYear() - dt.getFullYear()) * 12 + (now.getMonth() - dt.getMonth());
    if (monthsAgo >= 0 && monthsAgo < 12) {
      monthRevenue[11 - monthsAgo].total += (s.total || 0);
    }
  });

  const activeCustomers = customers.filter(c => c.activeTariff?.tariff).length;
  const totalCustomers = customers.length;

  return (
    <Page
      crumbs={['KiGo', user?.club?.name || 'Club', 'Dashboard']}
      title="Boshqaruv paneli"
      subtitle={`${user?.club?.name || 'Club'} · ${MONTHS[now.getMonth()]} ${now.getFullYear()}`}
      actions={
        <>
          <Btn icon="calendar" size="sm">Bu oy</Btn>
          <Btn variant="primary" icon="plus" size="sm" to="/a/kassa">Kassaga o'tish</Btn>
        </>
      }
    >
      <div className="kpi-grid">
        <KPI icon="users" label="Mijozlar" value={stats.customers} delta={`${activeCustomers}`} deltaMuted="faol" />
        <KPI icon="wallet" label="Bugun tushum" value={Math.round(todayRevenue / 1000).toLocaleString()} currency="ming so'm" delta={`${today.length}`} deltaMuted="savdo" />
        <KPI icon="layers" label="Tariflar" value={stats.tariffs} delta={`${stats.branches}`} deltaMuted="filial" />
        <KPI icon="user" label="Xodimlar" value={stats.employees} delta={`${stats.products}`} deltaMuted="mahsulot" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 16 }}>
        <KCard title="Tushum dinamikasi" sub="So'mda (ming) · oxirgi 12 oy">
          <BarChart
            data={monthRevenue.map(m => Math.round(m.total / 1000))}
            labels={monthRevenue.map(m => m.label)}
          />
        </KCard>

        <KCard title="Mijozlar darajasi">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 4 }}>Faol mijozlar</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                <span style={{ fontSize: 28, fontWeight: 700 }}>{activeCustomers}</span>
                <span style={{ fontSize: 13, color: 'var(--muted)' }}>/ {totalCustomers}</span>
              </div>
              <Progress value={totalCustomers ? (activeCustomers / totalCustomers) * 100 : 0} />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Btn to="/a/mijozlar" icon="users">Mijozlar ro'yxati</Btn>
              <Btn to="/a/tariflar" icon="layers">Tariflar</Btn>
              <Btn to="/a/hisobotlar" icon="chart">Hisobotlar</Btn>
            </div>
          </div>
        </KCard>
      </div>

      <KCard title="Bugungi savdolar" sub={`${today.length} ta operatsiya`} noBody>
        {today.length === 0 ? (
          <div style={{ padding: 30, textAlign: 'center', color: 'var(--muted)' }}>
            <Icon name="cart" size={32} style={{ marginBottom: 10 }} />
            <div>Hozircha savdolar yo'q. <a href="/a/kassa" style={{ color: 'var(--accent-hover)', fontWeight: 600 }}>Kassaga o'tish →</a></div>
          </div>
        ) : (
          <table className="kg-table">
            <thead>
              <tr>
                <th>Vaqt</th>
                <th>Mijoz</th>
                <th>Mahsulotlar</th>
                <th>To'lov</th>
                <th className="right">Summa</th>
              </tr>
            </thead>
            <tbody>
              {today.slice(0, 10).map(s => (
                <tr key={s._id}>
                  <td className="num">{new Date(s.createdAt).toLocaleTimeString('uz-UZ', { hour: '2-digit', minute: '2-digit' })}</td>
                  <td className="cell-strong">{s.customer?.name || '—'} {s.customer?.surname || ''}</td>
                  <td className="muted">{s.items?.length || 0} ta</td>
                  <td><Badge tone={s.paymentMethod === 'cash' ? 'success' : 'info'}>{s.paymentMethod === 'cash' ? 'Naqd' : s.paymentMethod === 'card' ? 'Karta' : s.paymentMethod === 'debt' ? 'Qarz' : '—'}</Badge></td>
                  <td className="num right cell-strong">{(s.total || 0).toLocaleString()} so'm</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </KCard>
    </Page>
  );
}
