import React, { useEffect, useState } from 'react';
import api from '../../../utils/api';
import { Page } from '../../components/Shell';
import { Btn, KCard, KPI, Chip, Donut, BarChart, Progress } from '../../components/primitives';

const MONTHS = ['Yan','Fev','Mar','Apr','May','Iyn','Iyl','Avg','Sen','Okt','Noy','Dek'];

export default function SuperDashboard() {
  const [stats, setStats] = useState(null);
  const [clubs, setClubs] = useState([]);
  const [dealers, setDealers] = useState([]);
  const [regions, setRegions] = useState([]);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    (async () => {
      const [s, c, d, r, p] = await Promise.all([
        api.get('/fitos/clubs/stats').catch(() => ({ data: null })),
        api.get('/fitos/clubs').catch(() => ({ data: [] })),
        api.get('/fitos/dealers').catch(() => ({ data: [] })),
        api.get('/fitos/regions').catch(() => ({ data: [] })),
        api.get('/fitos/payments').catch(() => ({ data: [] })),
      ]);
      setStats(s.data);
      setClubs(c.data || []);
      setDealers(d.data || []);
      setRegions(r.data || []);
      setPayments(p.data || []);
    })();
  }, []);

  const now = new Date();
  const monthRevenue = Array.from({ length: 12 }, (_, i) => {
    const monthIdx = (now.getMonth() - 11 + i + 12) % 12;
    return { idx: monthIdx, label: MONTHS[monthIdx], total: 0 };
  });
  payments.forEach(p => {
    if (!p.createdAt) return;
    const dt = new Date(p.createdAt);
    const monthsAgo = (now.getFullYear() - dt.getFullYear()) * 12 + (now.getMonth() - dt.getMonth());
    if (monthsAgo >= 0 && monthsAgo < 12) {
      const slot = monthRevenue[11 - monthsAgo];
      if (slot) slot.total += (p.amount || 0);
    }
  });

  const kindCounts = {};
  clubs.forEach(c => {
    const k = c.serviceType?.name || 'Boshqa';
    kindCounts[k] = (kindCounts[k] || 0) + 1;
  });
  const kindPalette = ['#16A34A', '#65A30D', '#84CC16', '#A3E635', '#D9F99D', '#BEF264'];
  const kindSegments = Object.entries(kindCounts).map(([n, v], i) => ({ label: n, v, c: kindPalette[i % kindPalette.length] }));
  const totalClubs = clubs.length;

  const regionData = regions.map(r => {
    const inRegion = clubs.filter(c => (c.region?._id || c.region) === r._id);
    return { name: r.name, count: inRegion.length };
  }).sort((a, b) => b.count - a.count).slice(0, 5);
  const maxRegionCount = Math.max(1, ...regionData.map(r => r.count));

  const totalMonth = monthRevenue[monthRevenue.length - 1].total;
  const prevMonth = monthRevenue[monthRevenue.length - 2]?.total || 0;
  const deltaPct = prevMonth ? Math.round(((totalMonth - prevMonth) / prevMonth) * 1000) / 10 : 0;

  const overdue = clubs.filter(c => c.status === 'expired' || (c.paidUntil && new Date(c.paidUntil) < now && c.status !== 'demo')).length;

  return (
    <Page
      crumbs={['KiGo', 'Boshqaruv paneli']}
      title="Boshqaruv paneli"
      subtitle={`Tarmoq bo'yicha umumiy ko'rinish · ${MONTHS[now.getMonth()]} ${now.getFullYear()}`}
      actions={
        <>
          <Btn icon="calendar" size="sm">Bu oy</Btn>
          <Btn icon="download" size="sm">Eksport</Btn>
          <Btn variant="primary" icon="plus" size="sm" to="/k/clubs">Yangi club</Btn>
        </>
      }
    >
      <div className="kpi-grid">
        <KPI icon="building" label="Faol clublar"
          value={stats?.active ?? clubs.filter(c => c.status === 'active').length}
          delta={`${stats?.demo ?? 0}`} deltaMuted="demoda"
        />
        <KPI icon="wallet" label="Oylik tushum"
          value={Math.round(totalMonth / 1000).toLocaleString('en-US').replace(/,/g, ' ')}
          currency="ming so'm"
          delta={`${deltaPct >= 0 ? '+' : ''}${deltaPct}%`}
          deltaDown={deltaPct < 0}
          deltaMuted="o'tgan oyga"
        />
        <KPI icon="handshake" label="Faol dillerlar"
          value={dealers.filter(d => d.isActive !== false).length}
          delta={`${dealers.length}`} deltaMuted="jami"
        />
        <KPI icon="alert" label="To'lov muddati o'tganlar"
          value={overdue}
          delta="kuzating" deltaDown deltaMuted=""
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 16 }}>
        <KCard
          title="Tushum dinamikasi"
          sub="So'mda (ming) · oxirgi 12 oy"
          actions={<>
            <Chip>Hammasi</Chip>
            <Chip on>Tushum</Chip>
            <Chip>Komission</Chip>
          </>}
        >
          <BarChart
            data={monthRevenue.map(m => Math.round(m.total / 1000))}
            labels={monthRevenue.map(m => m.label)}
          />
        </KCard>

        <KCard title="Club turi bo'yicha">
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14 }}>
            {kindSegments.length > 0 ? (
              <Donut segments={kindSegments} total={totalClubs} />
            ) : (
              <div style={{ padding: 40, color: 'var(--muted)' }}>Ma'lumot yo'q</div>
            )}
            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {kindSegments.map((s, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12.5 }}>
                  <span style={{ width: 8, height: 8, borderRadius: 999, background: s.c }} />
                  <span style={{ flex: 1, color: 'var(--text-mid)' }}>{s.label}</span>
                  <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{s.v}</span>
                  <span style={{ color: 'var(--muted)', fontFamily: 'var(--font-mono)', width: 42, textAlign: 'right' }}>
                    {totalClubs ? Math.round((s.v / totalClubs) * 100) : 0}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </KCard>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        <KCard
          title="Eng faol viloyatlar"
          actions={<a style={{ fontSize: 12, color: 'var(--accent-hover)', fontWeight: 600, textDecoration: 'none' }} href="/k/regions">Hammasi →</a>}
          noBody
        >
          <table className="kg-table">
            <thead>
              <tr><th>Viloyat</th><th className="right">Clublar</th><th style={{ width: 160 }}>Ulush</th></tr>
            </thead>
            <tbody>
              {regionData.length === 0 ? (
                <tr><td colSpan={3} style={{ padding: 30, textAlign: 'center', color: 'var(--muted)' }}>Ma'lumot yo'q</td></tr>
              ) : regionData.map((r, i) => (
                <tr key={i}>
                  <td className="cell-strong">{r.name}</td>
                  <td className="num right">{r.count}</td>
                  <td><Progress value={(r.count / maxRegionCount) * 100} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </KCard>

        <KCard
          title="Oxirgi to'lovlar"
          actions={<a style={{ fontSize: 12, color: 'var(--accent-hover)', fontWeight: 600, textDecoration: 'none' }} href="/k/finance">Hammasi →</a>}
        >
          <div className="tl">
            {payments.length === 0 ? (
              <div style={{ padding: 20, color: 'var(--muted)', textAlign: 'center' }}>Hozircha to'lovlar yo'q</div>
            ) : payments.slice(0, 6).map((p, i) => (
              <div key={i} className="tl-item">
                <div className="tl-time">{new Date(p.createdAt || Date.now()).toLocaleDateString('uz-UZ')}</div>
                <div className="tl-title">
                  <b>{p.club?.name || 'Club'}</b> — {Math.round((p.amount || 0) / 1000)}K so'm{p.period ? ` (${p.period})` : ''}
                </div>
              </div>
            ))}
          </div>
        </KCard>
      </div>
    </Page>
  );
}
