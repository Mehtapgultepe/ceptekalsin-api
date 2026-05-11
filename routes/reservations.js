const express = require('express');
const router = express.Router();
const sql = require('mssql');
const config = require('../db');

// Rezervasyon yap (stored procedure kullan)
router.post('/', async (req, res) => {
  const { tuketic_id, urun_id, miktar } = req.body;
  const pin = Math.floor(1000 + Math.random() * 9000).toString();
  try {
    const pool = await sql.connect(config);
    await pool.request()
      .input('p_Tuketic_ID', sql.Int, tuketic_id)
      .input('p_Urun_ID', sql.Int, urun_id)
      .input('p_Miktar', sql.Int, miktar || 1)
      .input('p_PIN_Kodu', sql.VarChar, pin)
      .execute('sp_Rezervasyon_Yapar');
    res.json({ success: true, data: { pin, message: 'Rezervasyon başarılı' } });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Kullanıcının rezervasyonlarını getir
router.get('/user/:id', async (req, res) => {
  try {
    const pool = await sql.connect(config);
    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .query(`
        SELECT 
          r.Islem_ID as id,
          r.PIN_Kodu as code,
          r.Durum as status,
          r.Olusturma_Zamani as reservedAt,
          r.Miktar as quantity,
          u.Urun_Adi as productName,
          u.Indirimli_Fiyat as price,
          m.Magaza_Adi as store
        FROM Rezervasyon r
        JOIN Urun u ON r.Urun_ID = u.Urun_ID
        JOIN Magaza m ON u.Magaza_ID = m.Magaza_ID
        WHERE r.Tuketic_ID = @id
        ORDER BY r.Olusturma_Zamani DESC
      `);
    res.json({ success: true, data: result.recordset });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// QR/PIN ile satışı tamamla
router.post('/complete', async (req, res) => {
  const { pin } = req.body;
  try {
    const pool = await sql.connect(config);
    await pool.request()
      .input('p_PIN_Kodu', sql.VarChar, pin)
      .execute('sp_QR_Satis_Tamamla');
    res.json({ success: true, message: 'Satış tamamlandı' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;