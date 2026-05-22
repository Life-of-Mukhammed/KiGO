import React, { useEffect, useState } from 'react';
import api from '../../../utils/api';
import { Page } from '../../components/Shell';
import Icon from '../../components/Icon';
import { Btn, KCard, Badge, Empty } from '../../components/primitives';

/* Audit log is synthesised from recent clubs/payments/messages until a dedicated audit endpoint exists. */

export default function Audit() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    (async () => {
      const [clubs, payments, messages] = await Promise.all([
        api.get('/fitos/clubs').catch(() => ({ data: [] })),
        api.get('/fitos/payments').catch(() => ({ data: [] })),
        api.get('/fitos/messages').catch(() => ({ data: [] })),
      ]);
      const list = [];
      (clubs.data || []).forEach(c => list.push({
        t: c.createdAt, u: 'Platform', a: 'Club yaratildi', e: c.name, tp: 'create',
      }));
      (payments.data || []).forEach(p => list.push({
        t: p.paidAt || p.createdAt, u: 'Tizim', a: "To'lov qabul qilindi",
        e: `${p.club?.name || 'Club'} · ${(p.amount || 0).toLocaleString()} so'm`, tp: 'system',
      }));
      (messages.data || []).forEach(m => list.push({
        t: m.createdAt, u: m.club?.name || 'Mijoz', a: 'Xabar yubordi', e: m.subject || (m.body || '').slice(0, 60), tp: m.status === 'replied' ? 'update' : 'auth',
      }));
      list.sort((a, b) => new Date(b.t || 0) - new Date(a.t || 0));
      setLogs(list.slice(0, 200));
    })();
  }, []);

  const logTone = (tp) => {
    if (tp === 'create')   return { tone: 'success', lbl: 'Yaratdi' };
    if (tp === 'update')   return { tone: 'info', lbl: "O'zgartirdi" };
    if (tp === 'delete')   return { tone: 'danger', lbl: "O'chirdi" };
    if (tp === 'auth')     return { tone: 'default', lbl: 'Aloqa' };
    return { tone: 'default', lbl: 'Tizim' };
  };

  return (
    <Page
      crumbs={['KiGo', 'Tizim', 'Audit log']}
      title="Audit log"
      subtitle={`Tizimdagi oxirgi o'zgarishlar · ${logs.length} ta voqea`}
      actions={<Btn icon="download" size="sm">CSV eksport</Btn>}
    >
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <div className="kg-search" style={{ marginLeft: 0, width: 320 }}>
          <Icon name="search" size={14} />
          <input placeholder="Foydalanuvchi yoki harakat" />
        </div>
      </div>

      <KCard noBody>
        {logs.length === 0 ? (
          <Empty icon="log" title="Audit log bo'sh" />
        ) : (
          <table className="kg-table">
            <thead>
              <tr>
                <th>Vaqt</th>
                <th>Foydalanuvchi</th>
                <th>Harakat</th>
                <th>Obyekt</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((l, i) => {
                const m = logTone(l.tp);
                return (
                  <tr key={i}>
                    <td className="num muted" style={{ fontSize: 12 }}>{new Date(l.t || Date.now()).toLocaleString('uz-UZ')}</td>
                    <td className="cell-strong">{l.u}</td>
                    <td>
                      <Badge tone={m.tone} dot>{m.lbl}</Badge>
                      <span style={{ marginLeft: 8, fontSize: 13 }}>{l.a}</span>
                    </td>
                    <td className="muted" style={{ fontSize: 12.5 }}>{l.e}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </KCard>
    </Page>
  );
}
