const router = require('express').Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Auth helper: accept platform admin or club admin (superadmin/admin).
// Platform admin sees all; club admin sees only their club.
async function gate(req, res, next) {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Token topilmadi' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const me = await User.findById(decoded.id);
    if (!me) return res.status(401).json({ message: 'Foydalanuvchi topilmadi' });
    req.me = me;
    next();
  } catch {
    res.status(401).json({ message: 'Token yaroqsiz' });
  }
}

router.use(gate);

// List users. Platform admin: all. Club admin: only same club.
router.get('/', async (req, res) => {
  const me = req.me;
  const filter = {};
  if (me.role === 'platformAdmin') {
    if (req.query.club) filter.club = req.query.club;
  } else if (me.role === 'superadmin' || me.role === 'admin') {
    if (!me.club) return res.json([]);
    filter.club = me.club;
  } else {
    return res.status(403).json({ message: "Ruxsat yo'q" });
  }
  const list = await User.find(filter).select('-password').populate('club', 'name').sort({ createdAt: -1 });
  res.json(list);
});

router.post('/', async (req, res) => {
  try {
    const me = req.me;
    const body = { ...req.body };
    if (me.role === 'platformAdmin') {
      // Allow any role and any club
    } else if (me.role === 'superadmin') {
      // Force club scope; cannot create platformAdmin or superadmin promotions
      body.club = me.club;
      if (body.role === 'platformAdmin') return res.status(403).json({ message: 'Ruxsat etilmaydi' });
      if (!['admin', 'cashier', 'superadmin'].includes(body.role)) body.role = 'admin';
    } else {
      return res.status(403).json({ message: "Ruxsat yo'q" });
    }
    if (!body.password) return res.status(400).json({ message: 'Parol kerak' });
    const u = await new User(body).save();
    const out = await User.findById(u._id).select('-password').populate('club', 'name');
    res.json(out);
  } catch (e) {
    res.status(400).json({ message: e.code === 11000 ? 'Bu login band' : e.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const me = req.me;
    const u = await User.findById(req.params.id);
    if (!u) return res.status(404).json({ message: 'Topilmadi' });
    if (me.role !== 'platformAdmin' && String(u.club) !== String(me.club)) {
      return res.status(403).json({ message: 'Boshqa club foydalanuvchisini tahrirlay olmaysiz' });
    }
    const body = { ...req.body };
    if (!body.password) delete body.password;
    if (me.role === 'superadmin' && body.role === 'platformAdmin') {
      return res.status(403).json({ message: 'Ruxsat etilmaydi' });
    }
    Object.assign(u, body);
    await u.save();
    const out = await User.findById(u._id).select('-password').populate('club', 'name');
    res.json(out);
  } catch (e) { res.status(400).json({ message: e.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    const me = req.me;
    if (String(req.params.id) === String(me._id)) {
      return res.status(400).json({ message: "O'zingizni o'chira olmaysiz" });
    }
    const u = await User.findById(req.params.id);
    if (!u) return res.status(404).json({ message: 'Topilmadi' });
    if (me.role !== 'platformAdmin' && String(u.club) !== String(me.club)) {
      return res.status(403).json({ message: 'Boshqa club foydalanuvchisini o\'chira olmaysiz' });
    }
    await User.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(400).json({ message: e.message }); }
});

module.exports = router;
