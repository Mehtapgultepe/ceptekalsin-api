const express = require('express');
const router = express.Router();
const sql = require('mssql');
const config = require('../db');

// Tüm ürünleri getir
router.get('/', async (req, res) => {
  try {
    const pool = await sql.connect(config);
    const result = await pool.request().query(`
      SELECT 
        u.Urun_ID as id,
        u.Urun_Adi as name,
        u.Barkod as barcode,
        u.Normal_Fiyat as originalPrice,
        u.Indirimli_Fiyat as discountedPrice,
        u.Son_Kullanim_Tarihi as expiryDate,
        u.Stok_Miktari as stock,
        u.Kategori as category,
        m.Magaza_Adi as store,
        m.Adres as storeAddress,
        m.Enlem as latitude,
        m.Boylam as longitude,
        DATEDIFF(day, GETDATE(), u.Son_Kullanim_Tarihi) as daysLeft,
        CAST(((u.Normal_Fiyat - u.Indirimli_Fiyat) / u.Normal_Fiyat) * 100 AS INT) as discountPercent
      FROM Urun u
      JOIN Magaza m ON u.Magaza_ID = m.Magaza_ID
      WHERE u.Stok_Miktari > 0
        AND u.Son_Kullanim_Tarihi >= CAST(GETDATE() AS DATE)
      ORDER BY u.Son_Kullanim_Tarihi ASC
    `);
    res.json({ success: true, data: result.recordset });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Tek ürün getir
router.get('/:id', async (req, res) => {
  try {
    const pool = await sql.connect(config);
    const result = await pool.request()
      .input('id', sql.Int, req.params.id)
      .query(`
        SELECT 
          u.Urun_ID as id,
          u.Urun_Adi as name,
          u.Normal_Fiyat as originalPrice,
          u.Indirimli_Fiyat as discountedPrice,
          u.Son_Kullanim_Tarihi as expiryDate,
          u.Stok_Miktari as stock,
          u.Kategori as category,
          m.Magaza_Adi as store,
          m.Enlem as latitude,
          m.Boylam as longitude,
          DATEDIFF(day, GETDATE(), u.Son_Kullanim_Tarihi) as daysLeft,
          CAST(((u.Normal_Fiyat - u.Indirimli_Fiyat) / u.Normal_Fiyat) * 100 AS INT) as discountPercent
        FROM Urun u
        JOIN Magaza m ON u.Magaza_ID = m.Magaza_ID
        WHERE u.Urun_ID = @id
      `);
    if (!result.recordset[0]) return res.status(404).json({ success: false, error: 'Ürün bulunamadı' });
    res.json({ success: true, data: result.recordset[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;