import React, { useEffect, useState } from 'react';
import api from '../../../utils/api';
import { Page } from '../../components/Shell';
import Icon from '../../components/Icon';
import { Btn, KCard, KPI, Badge, BarChart, Progress } from '../../components/primitives';

export default function DealerReport() {
  const [dealers, setDealers] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [payments, setPayments] = useState([]);

  useEffect(() => {
    (async () => {
      const [d, c, p] = await Promise.all([
        api.get('/fitos/dealers').catch(() => ({ data: [] })),
        api.get('/fitos/clubs').catch(() => ({ data: [] })),
        api.get('/fitos/payments').catch(() => ({ data: [] })),
      ]);
      setDealers(d.data || []);
      setClubs(c.data || []);
      setPayments(p.data || []);
    })();
  }, []);

  // Assume dealer commission = 8% by default. Group payments by dealer's region.
  // Since clubs have region (object), we map dealer region -> clubs in that region -> payments for those clubs.
  const rows = dealers.map(d => {
    const myRegion = d.region?._id || d.region;
    const myClubs = clubs.filter(c => (c.region?._id || c.region) === myRegion);
    const myClubIds = new Set(myClubs.map(c => c._id));
    const myPays = payments.filter(p => myClubIds.has(p.club?._id || p.club));
    const revenue = myPays.reduce((a, p) => a + (p.amount || 0), 0);
    const commission = Math.round(revenue * 0.08);
    return { d, clubs: myClubs.length, revenue, commission, payments: myPays.length };
  }).sort((a, b) => b.commission - a.commission);

  const totalCommission = rows.reduce((a, r) => a + r.commission, 0);
  const totalRevenue = rows.reduce((a, r) => a + r.revenue, 0);
  const initials = (d) => ((d.name?.[0] || '') + (d.surname?.[0] || '')).toUpperCase();
  const top5 = rows.slice(0, 5);
  const maxCom = top5[0]?.commission || 1;

  return (
    <Page
      crumbs={['KiGo', 'Hisobotlar', 'Dillerlar hisoboti']}
      title="Dillerlar hisoboti"
      subtitle="Diller orqali kelgan tushum va komission"
      actions={
        <>
          <Btn icon="calendar" size="sm">Hammasi</Btn>
          <Btn icon="download" size="sm">Excel</Btn>
          <Btn icon="download" size="sm">PDF</Btn>
        </>
      }
    >
      <div className="kpi-grid" style={{ marginBottom: 16 }}>
        <KPI label="Yangi clublar" value={clubs.length} delta="bu davrda" deltaMuted="" />
        <KPI label="Dillerlar orqali" value={rows.filter(r => r.clubs > 0).length} delta={`${dealers.length}`} deltaMuted="jami" />
        <KPI label="Jami komission" value={(totalCommission / 1000000).toFixed(2)} currency="mln so'm" delta="8%" deltaMuted="o'rtacha" />
        <KPI label="Yetakchi diller" value={rows[0] ? `${rows[0].d.name} ${rows[0].d.surname}` : '—'} style={{}} delta={rows[0] ? `${rows[0].clubs} club` : '—'} deltaMuted="" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16, marginBottom: 16 }}>
        <KCard title="Komission taqsimoti" sub="Eng samarali dillerlar bo'yicha">
          <BarChart data={top5.map(r => Math.round(r.commission / 1000))} labels={top5.map(r => initials(r.d))} />
        </KCard>

        <KCard title="TOP-5 dillerlar">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {top5.length === 0 ? (
              <div style={{ color: 'var(--muted)', padding: 20, textAlign: 'center' }}>Dillerlar yo'q</div>
            ) : top5.map((r, i) => (
              <div key={r.d._id}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--muted)', width: 18, fontFamily: 'var(--font-mono)' }}>#{i + 1}</div>
                  <div className="kg-avatar" style={{ width: 26, height: 26, fontSize: 10 }}>{initials(r.d)}</div>
                  <div style={{ flex: 1, fontSize: 13, fontWeight: 600 }}>{r.d.name} {r.d.surname}
                    <span style={{ marginLeft: 6, fontWeight: 500, fontSize: 11, color: 'var(--muted)' }}>· {r.d.region?.name || 'Hudud yo\'q'}</span>
                  </div>
                  <div style={{ fontSize: 12, fontFamily: 'var(--font-mono)', fontWeight: 600 }}>{(r.commission / 1000).toFixed(0)}K</div>
                </div>
                <div style={{ marginLeft: 28 }}><Progress value={(r.commission / maxCom) * 100} /></div>
                <div style={{ marginLeft: 28, fontSize: 11, color: 'var(--muted)', marginTop: 4 }}>{r.clubs} club · {r.payments} to'lov</div>
              </div>
            ))}
          </div>
        </KCard>
      </div>

      <KCard title="Dillerlar bo'yicha to'liq jadval" sub="Komission bo'yicha tartiblangan" noBody>
        <table className="kg-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Diller</th>
              <th>Hudud</th>
              <th className="right">Clublar</th>
              <th className="right">To'lovlar</th>
              <th className="right">Tushum</th>
              <th className="right">Komission 8%</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr><td colSpan={7} style={{ padding: 30, textAlign: 'center', color: 'var(--muted)' }}>Ma'lumot yo'q</td></tr>
            ) : rows.map((r, i) => (
              <tr key={r.d._id}>
                <td className="num muted">{i + 1}</td>
                <td>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div className="kg-avatar" style={{ width: 24, height: 24, fontSize: 9 }}>{initials(r.d)}</div>
                    <span className="cell-strong">{r.d.name} {r.d.surname}</span>
                  </div>
                </td>
                <td className="muted">{r.d.region?.name || '—'}</td>
                <td className="num right">{r.clubs}</td>
                <td className="num right">{r.payments}</td>
                <td className="num right">{(r.revenue / 1000).toFixed(0)}K</td>
                <td className="num right cell-strong" style={{ color: 'var(--accent-hover)' }}>{(r.commission / 1000).toFixed(0)}K</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr style={{ background: 'var(--bg-soft)' }}>
              <td colSpan={3} style={{ padding: '12px 16px', fontWeight: 700 }}>JAMI</td>
              <td className="num right cell-strong">{rows.reduce((a, r) => a + r.clubs, 0)}</td>
              <td className="num right cell-strong">{rows.reduce((a, r) => a + r.payments, 0)}</td>
              <td className="num right cell-strong">{(totalRevenue / 1000).toFixed(0)}K</td>
              <td className="num right cell-strong" style={{ color: 'var(--accent-hover)' }}>{(totalCommission / 1000).toFixed(0)}K</td>
            </tr>
          </tfoot>
        </table>
      </KCard>
    </Page>
  );
}
