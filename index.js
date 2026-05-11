const express = require('express');
const cors = require('cors');
const app = express();
app.use(cors());
app.use(express.json());

app.use((req, res, next) => {
  console.log(`${req.method} ${req.url}`);
  next();
});

// ── MOCK DATA ──────────────────────────────────
let products = [
  { id: 1, name: 'Süt 1L', barcode:'8690526123456', originalPrice: 25, discountedPrice: 15, discountPercent: 40, expiryDate: '2026-04-01', daysLeft: 0, stock: 10, category: 'Süt & Süt Ürünleri', emoji: '🥛', store: 'A101 Saadetdere', distance: '0.3km', latitude: 41.0082, longitude: 28.9784 },
  { id: 2, name: 'Ekmek', barcode:'8690526234567', originalPrice: 10, discountedPrice: 5, discountPercent: 50, expiryDate: '2026-04-01', daysLeft: 0, stock: 20, category: 'Ekmek & Unlu', emoji: '🍞', store: 'BİM Bahçeyolu', distance: '0.8km', latitude: 41.0092, longitude: 28.9794 },
  { id: 3, name: 'Yoğurt 500g', barcode:'8690526345678', originalPrice: 30, discountedPrice: 20, discountPercent: 33, expiryDate: '2026-04-01', daysLeft: 0, stock: 5, category: 'Süt & Süt Ürünleri', emoji: '🥗', store: 'ŞOK Üç Evler', distance: '1.2km', latitude: 41.0102, longitude: 28.9804 },
  { id: 4, name: 'Tavuk Göğsü 500g', barcode:'8690526456789', originalPrice: 70, discountedPrice: 45, discountPercent: 35, expiryDate: '2026-04-04', daysLeft: 3, stock: 8, category: 'Et & Tavuk', emoji: '🥩', store: 'ŞOK Üç Evler', distance: '1.2km', latitude: 41.0102, longitude: 28.9804 },
  { id: 5, name: 'Meyve Suyu 1L', barcode:'8690526567890', originalPrice: 28, discountedPrice: 18, discountPercent: 35, expiryDate: '2026-04-06', daysLeft: 5, stock: 15, category: 'İçecek', emoji: '🥤', store: 'A101 Saadetdere', distance: '0.3km', latitude: 41.0082, longitude: 28.9784 },
  { id: 6, name: 'Kaşar Peyniri 200g', barcode:'8690526678901', originalPrice: 55, discountedPrice: 32, discountPercent: 40, expiryDate: '2026-04-01', daysLeft: 0, stock: 3, category: 'Süt & Süt Ürünleri', emoji: '🧀', store: 'Migros Esenyurt', distance: '1.5km', latitude: 41.0112, longitude: 28.9814 },
];

let users = [
  { id: 1, name: 'Ayşe Kaya', email: 'ayse@gmail.com', password: '123456', savedKg: 18, totalShopping: 47, totalSaving: 312, points: 485 },
];

let reservations = [
  { id: 1, tuketic_id: 1, urun_id: 1, miktar: 1, pin: '1234', code: 'CPK-1234', status: 'Bekliyor', reservedAt: new Date().toISOString(), expiresAt: new Date(Date.now() + 3*60*60*1000).toISOString(), product: null },
  { id: 2, tuketic_id: 1, urun_id: 4, miktar: 1, pin: '5678', code: 'CPK-5678', status: 'Tamamlandı', reservedAt: new Date(Date.now() - 86400000).toISOString(), expiresAt: new Date(Date.now() - 76400000).toISOString(), product: null },
];

let notifications = [
  { id: 1, title: 'Fırsat Kaçıyor!', body: "A101 Saadetdere'de Süt 1L %40 indirimle sadece ₺15!", tag: '🥛 Süt & Süt Ürünleri', time: '5 dk', unread: true, urgent: false, emoji: '💥' },
  { id: 2, title: 'Son Gün!', body: "BİM Bahçeyolu'nda Ekmek %50 indirimle sadece ₺5!", tag: '🔥 Bugün bitiyor', time: '1 sa', unread: true, urgent: true, emoji: '🚨' },
  { id: 3, title: 'Yeni İndirim', body: "ŞOK Üç Evler'de Tavuk Göğsü %35 indirimle ₺45!", tag: '🥩 Et & Tavuk', time: '3 sa', unread: true, urgent: false, emoji: '🎉' },
];

// ── ROUTES ─────────────────────────────────────
app.get('/', (req, res) => res.json({ message: '🚀 Cepte Kalsın API çalışıyor!' }));

// Products
app.get('/api/products', (req, res) => {
  res.json({ success: true, data: products });
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find(p => p.id === parseInt(req.params.id));
  if (!product) return res.status(404).json({ success: false, error: 'Ürün bulunamadı' });
  res.json({ success: true, data: product });
});

app.post('/api/products', (req, res) => {
  const discount = Math.round((req.body.originalPrice - req.body.discountedPrice) / req.body.originalPrice * 100);
  const today = new Date();
  const expiry = new Date(req.body.expiry || req.body.expiryDate);
  const daysLeft = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
  const newProduct = {
    id: Date.now(),
    store: 'A101 Saadetdere',
    distance: '0.3km',
    latitude: 41.0082,
    longitude: 28.9784,
    discountPercent: discount,
    expiryDate: req.body.expiry || req.body.expiryDate,
    daysLeft: Math.max(0, daysLeft),
    ...req.body,
  };
  products.push(newProduct);
  res.json({ success: true, data: newProduct });
});

app.put('/api/products/:id', (req, res) => {
  const idx = products.findIndex(p => p.id === parseInt(req.params.id));
  if (idx === -1) return res.status(404).json({ success: false, error: 'Ürün bulunamadı' });
  const discount = Math.round((req.body.originalPrice - req.body.discountedPrice) / req.body.originalPrice * 100);
  const today = new Date();
  const expiry = new Date(req.body.expiry || req.body.expiryDate);
  const daysLeft = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
  products[idx] = { ...products[idx], ...req.body, discountPercent: discount, daysLeft: Math.max(0, daysLeft) };
  res.json({ success: true, data: products[idx] });
});

app.delete('/api/products/:id', (req, res) => {
  products = products.filter(p => p.id !== parseInt(req.params.id));
  res.json({ success: true });
});

// Auth
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const user = users.find(u => u.email === email && u.password === password);
  if (!user) return res.status(401).json({ success: false, error: 'E-posta veya şifre hatalı' });
  const { password: _, ...userWithoutPassword } = user;
  res.json({ success: true, data: userWithoutPassword });
});

app.post('/api/auth/register', (req, res) => {
  const { ad, soyad, email, password } = req.body;
  const exists = users.find(u => u.email === email);
  if (exists) return res.status(400).json({ success: false, error: 'Bu e-posta zaten kayıtlı' });
  const newUser = { id: users.length + 1, name: `${ad} ${soyad}`, email, password, savedKg: 0, totalShopping: 0, totalSaving: 0, points: 0 };
  users.push(newUser);
  res.json({ success: true, message: 'Kayıt başarılı' });
});

// Reservations
app.get('/api/reservations/user/:id', (req, res) => {
  const userRes = reservations
    .filter(r => r.tuketic_id === parseInt(req.params.id))
    .map(r => ({ ...r, product: products.find(p => p.id === r.urun_id) }));
  res.json({ success: true, data: userRes });
});

app.get('/api/reservations', (req, res) => {
  const all = reservations.map(r => ({ ...r, product: products.find(p => p.id === r.urun_id) }));
  res.json({ success: true, data: all });
});

app.post('/api/reservations', (req, res) => {
  const { tuketic_id, urun_id, miktar = 1 } = req.body;
  const product = products.find(p => p.id === urun_id);
  if (!product) return res.status(404).json({ success: false, error: 'Ürün bulunamadı' });
  if (product.stock < miktar) return res.status(400).json({ success: false, error: 'Yetersiz stok' });
  product.stock -= miktar;
  const pin = Math.floor(1000 + Math.random() * 9000).toString();
  const code = `CPK-${Math.floor(1000 + Math.random() * 9000)}`;
  const reservation = {
    id: reservations.length + 1, tuketic_id, urun_id, miktar, pin, code,
    status: 'Bekliyor',
    reservedAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 3 * 60 * 60 * 1000).toISOString(),
    product,
  };
  reservations.push(reservation);
  res.json({ success: true, data: { pin, code, reservation } });
});

app.post('/api/reservations/complete', (req, res) => {
  const { pin } = req.body;
  const reservation = reservations.find(r => r.pin === pin && r.status === 'Bekliyor');
  if (!reservation) return res.status(400).json({ success: false, error: 'Geçersiz PIN' });
  reservation.status = 'Tamamlandı';
  const user = users.find(u => u.id === reservation.tuketic_id);
  if (user) { user.savedKg += 0.5; user.points += 10; }
  res.json({ success: true, message: 'Satış tamamlandı' });
});

// Users
app.get('/api/users/:id', (req, res) => {
  const user = users.find(u => u.id === parseInt(req.params.id));
  if (!user) return res.status(404).json({ success: false, error: 'Kullanıcı bulunamadı' });
  const { password: _, ...userWithoutPassword } = user;
  res.json({ success: true, data: userWithoutPassword });
});

// Notifications
app.get('/api/notifications/:userId', (req, res) => {
  res.json({ success: true, data: notifications });
});

// ── START ───────────────────────────────────────
app.listen(3000, () => console.log('🚀 Mock API http://localhost:3000 adresinde çalışıyor'));