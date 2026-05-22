import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import Icon from '../components/Icon';
import { Btn } from '../components/primitives';

const HOME_BY_ROLE = {
  platformAdmin: '/k',
  superadmin:    '/a',
  admin:         '/m',
  cashier:       '/m',
  user:          '/u',
};

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ login: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({ clubs: '—', regions: '—', dealers: '—' });

  React.useEffect(() => {
    api.get('/fitos/clubs/stats').then(r => setStats(s => ({ ...s, clubs: r.data?.total ?? '—' }))).catch(() => {});
  }, []);

  if (user) return <Navigate to={HOME_BY_ROLE[user.role] || '/u'} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await login(form.login, form.password);
      navigate(HOME_BY_ROLE[res?.user?.role] || '/u');
    } catch (err) {
      toast.error(err.response?.data?.message || "Login yoki parol noto'g'ri");
    } finally {
      setLoading(false);
    }
  };

  const seed = async () => {
    try { const r = await api.post('/auth/seed'); toast.success(r.data.message || 'Yaratildi'); }
    catch { toast.error('Xato'); }
  };

  return (
    <div className="kg-login">
      <div className="kg-login-side">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, position: 'relative', zIndex: 1 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'rgba(255,255,255,0.15)',
            display: 'grid', placeItems: 'center',
            fontWeight: 700, fontSize: 16, letterSpacing: '-0.02em',
          }}>K</div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 18 }}>KiGo</div>
            <div style={{ fontSize: 11, opacity: 0.7, letterSpacing: '0.08em', textTransform: 'uppercase' }}>CRM tizimi</div>
          </div>
        </div>
        <div style={{ marginTop: 'auto', position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: 13, opacity: 0.7, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', marginBottom: 14 }}>
            CRM tizimi
          </div>
          <h2 style={{ fontSize: 36, fontWeight: 700, letterSpacing: '-0.025em', margin: '0 0 14px', maxWidth: 460, lineHeight: 1.15 }}>
            Sport va xizmat clublarini bir oynadan boshqaring
          </h2>
          <p style={{ fontSize: 14, opacity: 0.75, maxWidth: 420, lineHeight: 1.6, margin: 0 }}>
            PS, tennis, bilyard, fitness va boshqa maishiy xizmat ko'rsatuvchilar uchun yagona platforma.
            Viloyatlar, tariflar va dillerlar — barchasi nazoratingizda.
          </p>
          <div style={{ display: 'flex', gap: 24, marginTop: 36, fontSize: 12, opacity: 0.8 }}>
            <div>
              <div style={{ fontSize: 22, fontWeight: 700, color: '#86efac' }}>{stats.clubs}</div>
              <div>Faol club</div>
            </div>
          </div>
        </div>
        <div style={{ position: 'absolute', bottom: 24, left: 48, fontSize: 11, opacity: 0.5, zIndex: 1 }}>
          © {new Date().getFullYear()} KiGo CRM
        </div>
      </div>

      <div className="kg-login-form-wrap">
        <div className="kg-login-form">
          <div style={{ marginBottom: 28 }}>
            <h1 style={{ fontSize: 26, fontWeight: 700, letterSpacing: '-0.02em', margin: '0 0 6px' }}>Tizimga kirish</h1>
            <p style={{ color: 'var(--muted)', fontSize: 13, margin: 0 }}>Davom etish uchun hisob ma'lumotlaringizni kiriting</p>
          </div>

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div className="field">
              <label>Login</label>
              <div className="input-wrap">
                <Icon name="user" size={14} className="pfx" />
                <input
                  className="kg-input with-prefix"
                  value={form.login}
                  onChange={e => setForm({ ...form, login: e.target.value })}
                  placeholder="login"
                  required
                  autoFocus
                />
              </div>
            </div>
            <div className="field">
              <label>Parol</label>
              <div className="input-wrap">
                <Icon name="lock" size={14} className="pfx" />
                <input
                  className="kg-input with-prefix"
                  type={showPass ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm({ ...form, password: e.target.value })}
                  placeholder="••••••••"
                  required
                />
                <Icon
                  name={showPass ? 'x' : 'eye'}
                  size={14}
                  style={{ position: 'absolute', right: 12, top: 12, color: 'var(--muted)', cursor: 'pointer' }}
                  onClick={() => setShowPass(!showPass)}
                />
              </div>
            </div>

            <Btn variant="primary" type="submit" style={{ width: '100%', justifyContent: 'center', height: 42, marginTop: 8 }} disabled={loading}>
              {loading ? 'Kirilmoqda...' : 'Kirish'}
              {!loading && <Icon name="arrowRight" size={14} />}
            </Btn>
          </form>

          <div style={{
            marginTop: 28, padding: '12px 14px', borderRadius: 10,
            background: 'var(--accent-soft-2)', border: '1px solid var(--accent-soft)',
            fontSize: 12, color: 'var(--text-mid)', display: 'flex', gap: 10, alignItems: 'flex-start',
          }}>
            <Icon name="shield" size={16} style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 1 }} />
            <div>
              <b>Platform admin:</b> <code>kigo</code> / <code>kigo123</code><br />
              <button onClick={seed} style={{ background: 'none', border: 'none', color: 'var(--accent-hover)', fontWeight: 600, cursor: 'pointer', padding: 0, marginTop: 4 }}>
                Birinchi marta? Admin yaratish →
              </button>
            </div>
          </div>

          <div style={{ marginTop: 36, fontSize: 11, color: 'var(--muted-2)', textAlign: 'center' }}>
            Yordam: <a href="mailto:support@kigo.uz" style={{ color: 'var(--accent-hover)', textDecoration: 'none', fontWeight: 600 }}>support@kigo.uz</a>
          </div>
        </div>
      </div>
    </div>
  );
}
