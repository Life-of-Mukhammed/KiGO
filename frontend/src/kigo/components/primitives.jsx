import React from 'react';
import { Link } from 'react-router-dom';
import Icon from './Icon';

export function Badge({ tone = 'default', dot, children, style }) {
  const cls = tone === 'default' ? 'badge' : `badge badge-${tone}`;
  return (
    <span className={cls} style={style}>
      {dot && <span className="dot" />}
      {children}
    </span>
  );
}

export function Btn({ variant = 'default', size, icon, iconRight, children, style, to, onClick, type = 'button', disabled, className = '' }) {
  const cls = ['btn'];
  if (variant === 'primary') cls.push('btn-primary');
  if (variant === 'ghost') cls.push('btn-ghost');
  if (variant === 'danger') cls.push('btn-danger');
  if (size === 'sm') cls.push('btn-sm');
  if (className) cls.push(className);
  const inner = (
    <>
      {icon && <Icon name={icon} size={14} />}
      {children}
      {iconRight && <Icon name={iconRight} size={14} />}
    </>
  );
  if (to) {
    return (
      <Link to={to} className={cls.join(' ')} style={style} onClick={onClick}>
        {inner}
      </Link>
    );
  }
  return (
    <button type={type} className={cls.join(' ')} style={style} onClick={onClick} disabled={disabled}>
      {inner}
    </button>
  );
}

export function KCard({ title, sub, actions, children, className = '', style, noBody }) {
  return (
    <div className={`kg-card ${className}`} style={style}>
      {(title || actions) && (
        <div className="kg-card-head">
          {title && (
            <div>
              <h3>{title}</h3>
              {sub && <div className="sub">{sub}</div>}
            </div>
          )}
          {actions && <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>{actions}</div>}
        </div>
      )}
      {noBody ? children : <div className="kg-card-body">{children}</div>}
    </div>
  );
}

export function KPI({ icon, label, value, currency, delta, deltaDown, deltaMuted, style }) {
  return (
    <div className="kpi" style={style}>
      <div className="lbl">
        {icon && <Icon name={icon} size={13} />}
        {label}
      </div>
      <div className="val">
        {value}
        {currency && <span className="cur"> {currency}</span>}
      </div>
      {delta && (
        <div className={`delta ${deltaDown ? 'down' : ''}`}>
          {!deltaDown ? <Icon name="arrowUp" size={12} /> : <Icon name="arrowDown" size={12} />}
          {delta}
          {deltaMuted && <span className="muted">{deltaMuted}</span>}
        </div>
      )}
    </div>
  );
}

export function Toggle({ on, onChange }) {
  return (
    <span
      className={`toggle ${on ? 'on' : ''}`}
      onClick={() => onChange && onChange(!on)}
      role="switch"
      aria-checked={on}
    />
  );
}

export function Chip({ on, onClick, children, style }) {
  return (
    <span className={`chip ${on ? 'on' : ''}`} onClick={onClick} style={style}>
      {children}
    </span>
  );
}

export function Empty({ icon = 'info', title, desc, actions }) {
  return (
    <div className="empty">
      <div className="empty-ico">
        <Icon name={icon} size={26} />
      </div>
      {title && <h3>{title}</h3>}
      {desc && <p>{desc}</p>}
      {actions && <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>{actions}</div>}
    </div>
  );
}

export function Progress({ value = 0, tone }) {
  const fillCls = tone === 'warn' ? 'warn' : tone === 'bad' ? 'bad' : '';
  return (
    <div className="prg">
      <div className={`fill ${fillCls}`} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export function Sparkline({ data = [], color = 'var(--accent)', w = 120, h = 36, fill = true }) {
  if (!data.length) return null;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const range = max - min || 1;
  const stepX = w / (data.length - 1 || 1);
  const pts = data.map((v, i) => [i * stepX, h - ((v - min) / range) * (h - 4) - 2]);
  const d = pts.map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(' ');
  const area = `${d} L${w},${h} L0,${h} Z`;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="none">
      {fill && <path d={area} fill={color} opacity="0.12" />}
      <path d={d} fill="none" stroke={color} strokeWidth="1.5" />
    </svg>
  );
}

export function Donut({ segments, size = 160, thickness = 22, total }) {
  if (!segments?.length) return null;
  const sum = total ?? segments.reduce((a, b) => a + b.v, 0);
  let acc = 0;
  const stops = segments.map(s => {
    const start = (acc / sum) * 100;
    acc += s.v;
    const end = (acc / sum) * 100;
    return `${s.c} ${start}% ${end}%`;
  }).join(', ');
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', background: `conic-gradient(${stops})`, position: 'relative', flexShrink: 0 }}>
      <div style={{ position: 'absolute', inset: thickness, background: 'var(--card)', borderRadius: '50%', display: 'grid', placeItems: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 600, letterSpacing: '0.05em', textTransform: 'uppercase' }}>Jami</div>
          <div style={{ fontSize: 22, fontWeight: 700, letterSpacing: '-0.02em' }}>{sum}</div>
        </div>
      </div>
    </div>
  );
}

export function BarChart({ data = [], labels = [], height = 180 }) {
  const max = Math.max(...data, 1);
  return (
    <div className="bar-chart" style={{ height }}>
      {data.map((v, i) => (
        <div className="col" key={i}>
          <div className="bar" style={{ height: `${(v / max) * 100}%` }}>
            <div className="fill" style={{ height: i === data.length - 1 ? '100%' : '65%' }} />
          </div>
          {labels[i] != null && <div>{labels[i]}</div>}
        </div>
      ))}
    </div>
  );
}

export function ClubKindIcon({ kind = 'ps' }) {
  const map = { ps: 'gamepad', tennis: 'tennis', billiard: 'billiard', fitness: 'fitness', other: 'home' };
  return (
    <div className="club-ico">
      <Icon name={map[kind] || 'home'} size={16} />
    </div>
  );
}

export function Field({ label, required, hint, children, style }) {
  return (
    <div className="field" style={style}>
      {label && (
        <label>
          {label}
          {required && <span className="req"> *</span>}
        </label>
      )}
      {children}
      {hint && <div className="hint">{hint}</div>}
    </div>
  );
}

export function Modal({ open, title, sub, onClose, children, footer, width = 520 }) {
  if (!open) return null;
  return (
    <div className="kg-overlay" onClick={onClose}>
      <div className="kg-modal" style={{ width }} onClick={e => e.stopPropagation()}>
        {(title || sub) && (
          <div className="kg-modal-head">
            {title && <h3>{title}</h3>}
            {sub && <p>{sub}</p>}
          </div>
        )}
        <div className="kg-modal-body">{children}</div>
        {footer && <div className="kg-modal-foot">{footer}</div>}
      </div>
    </div>
  );
}
