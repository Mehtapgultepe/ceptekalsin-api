const express = require('express');
const router = express.Router();
const sql = require('mssql');
const config = require('../db');

// Kullanıcı profili
router.get('/:id', async (req, res) => {
  try {
    const pool = await sql.connect(config);
    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .query(`
        SELECT 
          t.Tuketic_ID as id,
          t.Ad as name,
          t.Soyad as surname,
          t.Email as email,
          t.Kurtarilan_Gida_Kg as savedKg,
          COUNT(r.Islem_ID) as totalShopping,
          SUM(u.Normal_Fiyat - u.Indirimli_Fiyat) as totalSaving
        FROM Tuketic t
        LEFT JOIN Rezervasyon r ON t.Tuketic_ID = r.Tuketic_ID AND r.Durum = 'Tamamlandı'
        LEFT JOIN Urun u ON r.Urun_ID = u.Urun_ID
        WHERE t.Tuketic_ID = @id
        GROUP BY t.Tuketic_ID, t.Ad, t.Soyad, t.Email, t.Kurtarilan_Gida_Kg
      `);
    res.json({ success: true, data: result.recordset[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;