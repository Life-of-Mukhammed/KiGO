import React, { useEffect, useState } from 'react';
import api from '../../../utils/api';
import { useAuth } from '../../../context/AuthContext';
import { useSmena } from '../../../context/SmenaContext';
import { Page } from '../../components/Shell';
import Icon from '../../components/Icon';
import { Btn, KCard, KPI, Badge } from '../../components/primitives';
import toast from 'react-hot-toast';

export default function UserDashboard() {
  const { user } = useAuth();
  const { currentSmena, openSmena } = useSmena();
  const [todayCount, setTodayCount] = useState({ visits: 0, sales: 0, revenue: 0 });

  useEffect(() => {
    (async () => {
      const [a, s] = await Promise.all([
        api.get('/attendance').catch(() => ({ data: [] })),
        api.get('/sales').catch(() => ({ data: [] })),
      ]);
      const today = new Date();
      const todayA = (a.data || []).filter(x => new Date(x.time || x.createdAt).toDateString() === today.toDateString());
      const todayS = (s.data || []).filter(x => new Date(x.createdAt).toDateString() === today.toDateString());
      setTodayCount({ visits: todayA.length, sales: todayS.length, revenue: todayS.reduce((a, x) => a + (x.total || 0), 0) });
    })();
  }, []);

  return (
    <Page
      crumbs={['KiGo', 'Bosh sahifa']}
      title={`Salom, ${user?.name || ''}!`}
      subtitle={new Date().toLocaleDateString('uz-UZ', { weekday: 'long', day: 'numeric', month: 'long' })}
      actions={<Btn variant="primary" icon="cart" size="sm" to="/u/kassa">Kassaga kirish</Btn>}
    >
      <KCard style={{ marginBottom: 14, background: currentSmena ? 'var(--accent-soft-2)' : 'var(--warn-soft)', borderColor: currentSmena ? 'var(--accent)' : 'var(--warn)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 10,
            background: 'var(--card)',
            color: currentSmena ? 'var(--accent-hover)' : 'var(--warn)',
            display: 'grid', placeItems: 'center',
          }}>
            <Icon name={currentSmena ? 'check' : 'clock'} size={22} />
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ fontWeight: 700, fontSize: 15 }}>
              {currentSmena ? 'Smena ochilgan' : 'Smena ochilmagan'}
            </div>
            <div style={{ fontSize: 12, color: 'var(--muted)' }}>
              {currentSmena
                ? `Sizning xizmatingiz davomida ${todayCount.visits} ta tashrif`
                : 'Ishni boshlash uchun smenani oching'}
            </div>
          </div>
          {!currentSmena && (
            <Btn variant="primary" size="sm" onClick={async () => { try { await openSmena(); toast.success('Smena ochildi'); } catch { toast.error('Xato'); } }}>
              Smenani ochish
            </Btn>
          )}
        </div>
      </KCard>

      <div className="kpi-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
        <KPI icon="user" label="Bugun tashriflar" value={todayCount.visits} delta="QR + qo'lda" deltaMuted="" />
        <KPI icon="cart" label="Bugun savdolar" value={todayCount.sales} delta="bugun" deltaMuted="" />
        <KPI icon="wallet" label="Bugun tushum" value={Math.round(todayCount.revenue / 1000).toLocaleString()} currency="ming so'm" delta="bugun" deltaMuted="" />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginTop: 14 }}>
        <KCard title="Tezkor harakat">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <Btn icon="qr" to="/u/kassa">QR skaner</Btn>
            <Btn icon="cart" to="/u/kassa">Kassa</Btn>
            <Btn icon="user" to="/u/profile">Mening profilim</Btn>
            <Btn icon="clock" to="/u/visits">Tashriflar</Btn>
          </div>
        </KCard>
        <KCard title="Yordam">
          <div style={{ fontSize: 13, color: 'var(--text-mid)', lineHeight: 1.6 }}>
            <p style={{ margin: '0 0 8px' }}>Muammo paydo bo'lsa, club rahbariga murojaat qiling.</p>
            <p style={{ margin: 0 }}>
              <Icon name="info" size={14} style={{ verticalAlign: 'middle', marginRight: 6, color: 'var(--accent)' }} />
              QR kod kamerasi ishlamasa, qo'lda telefon raqamini kiriting.
            </p>
          </div>
        </KCard>
      </div>
    </Page>
  );
}
