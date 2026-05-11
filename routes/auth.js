const express = require('express');
const router = express.Router();
const sql = require('mssql');
const config = require('../db');

// Giriş
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const pool = await sql.connect(config);
    const result = await pool.request()
      .input('email', sql.NVarChar, email)
      .query(`
        SELECT Tuketic_ID as id, Ad, Soyad, Email, Kurtarilan_Gida_Kg as savedKg
        FROM Tuketic
        WHERE Email = @email AND Sifre = @password
      `);
    if (!result.recordset[0]) {
      return res.status(401).json({ success: false, error: 'E-posta veya şifre hatalı' });
    }
    res.json({ success: true, data: result.recordset[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Kayıt
router.post('/register', async (req, res) => {
  const { ad, soyad, email, password, telefon } = req.body;
  try {
    const pool = await sql.connect(config);
    await pool.request()
      .input('ad', sql.NVarChar, ad)
      .input('soyad', sql.NVarChar, soyad)
      .input('email', sql.NVarChar, email)
      .input('password', sql.NVarChar, password)
      .input('telefon', sql.NVarChar, telefon)
      .query(`
        INSERT INTO Tuketic (Ad, Soyad, Email, Sifre, Telefon, Kurtarilan_Gida_Kg)
        VALUES (@ad, @soyad, @email, @password, @telefon, 0)
      `);
    res.json({ success: true, message: 'Kayıt başarılı' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

module.exports = router;