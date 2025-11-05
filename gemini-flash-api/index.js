// 1. Imports (Format CommonJS)
require('dotenv').config();
const express = require('express');
const multer = require('multer');
// PASTIKAN NAMA PAKET INI BENAR
const { GoogleGenerativeAI } = require('@google/generative-ai'); 

// 2. Inisialisasi Aplikasi
const app = express();
const PORT = process.env.PORT || 3000;

// 3. Konfigurasi Google AI
const ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const GEMINI_MODEL = "gemini-2.5-flash";

// 4. Konfigurasi Multer
const upload = multer({ storage: multer.memoryStorage() });

// 5. Middleware
app.use(express.json());

// ===========================================
// ENDPOINTS API
// ===========================================

/**
 * Endpoint 1: /generate-text (Endpoint ini sudah benar)
 */
app.post('/generate-text', async (req, res) => {
  console.log('Menerima request /generate-text...');
  try {
    const { prompt } = req.body;
    if (!prompt) {
      console.log('Error: Prompt tidak ditemukan di body.');
      return res.status(400).json({ message: "Error: 'prompt' dibutuhkan di dalam JSON body." });
    }
    const model = ai.getGenerativeModel({ model: GEMINI_MODEL });
    // Panggilan ini sudah benar
    const response = await model.generateContent(prompt); 
    console.log('Sukses: Respon dihasilkan.');
    res.status(200).json({ result: response.response.text() });
  } catch (e) {
    console.error('Error di /generate-text:', e.message);
    res.status(500).json({ message: e.message });
  }
});

/**
 * Endpoint 2: /generate-from-image
 */
app.post('/generate-from-image', upload.single('image'), async (req, res) => {
  console.log('Menerima request /generate-from-image...');
  try {
    if (!req.file) {
      console.log('Error: Tidak ada file gambar yang di-upload.');
      return res.status(400).json({ message: "Error: File 'image' dibutuhkan." });
    }
    const { prompt } = req.body;
    const base64Image = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype;
    const model = ai.getGenerativeModel({ model: GEMINI_MODEL });
    const contents = [
      { inlineData: { data: base64Image, mimeType } },
      { text: prompt || "Jelaskan gambar ini." }
    ];
    
    // ======== PERBAIKAN DI SINI ========
    // Kita hapus pembungkus { contents }
    const response = await model.generateContent(contents); 
    // ===================================

    console.log('Sukses: Respon gambar dihasilkan.');
    res.status(200).json({ result: response.response.text() });
  } catch (e) {
    console.error('Error di /generate-from-image:', e.message);
    res.status(500).json({ message: e.message });
  }
});

/**
 * Endpoint 3: /generate-from-document
 */
app.post('/generate-from-document', upload.single('document'), async (req, res) => {
  console.log('Menerima request /generate-from-document...');
  try {
    if (!req.file) {
      console.log('Error: Tidak ada file dokumen yang di-upload.');
      return res.status(400).json({ message: "Error: File 'document' dibutuhkan." });
    }
    const { prompt } = req.body;
    const base64Document = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype;
    const model = ai.getGenerativeModel({ model: GEMINI_MODEL });
    const contents = [
      { inlineData: { data: base64Document, mimeType } },
      { text: prompt || "Buat ringkasan dari dokumen berikut." }
    ];

    // ======== PERBAIKAN DI SINI ========
    // Kita hapus pembungkus { contents }
    const response = await model.generateContent(contents);
    // ===================================

    console.log('Sukses: Respon dokumen dihasilkan.');
    res.status(200).json({ result: response.response.text() });
  } catch (e) {
    console.error('Error di /generate-from-document:', e.message);
    res.status(500).json({ message: e.message });
  }
});

/**
 * Endpoint 4: /generate-from-audio
 */
app.post('/generate-from-audio', upload.single('audio'), async (req, res) => {
  console.log('Menerima request /generate-from-audio...');
  try {
    if (!req.file) {
      console.log('Error: Tidak ada file audio yang di-upload.');
      return res.status(400).json({ message: "Error: File 'audio' dibutuhkan." });
    }
    const { prompt } = req.body;
    const base64Audio = req.file.buffer.toString('base64');
    const mimeType = req.file.mimetype;
    const model = ai.getGenerativeModel({ model: GEMINI_MODEL });
    const contents = [
      { inlineData: { data: base64Audio, mimeType } },
      { text: prompt || "Transkripsikan audio ini." }
    ];

    // ======== PERBAIKAN DI SINI ========
    // Kita hapus pembungkus { contents }
    const response = await model.generateContent(contents);
    // ===================================

    console.log('Sukses: Respon audio dihasilkan.');
    res.status(200).json({ result: response.response.text() });
  } catch (e) {
    if (e.message.includes('model does not support')) {
      console.error('Error: Model tidak mendukung audio.', e.message);
      return res.status(400).json({ message: `Error: Model ${GEMINI_MODEL} mungkin tidak mendukung input audio. Coba model lain seperti gemini-1.5-pro.` });
    }
    console.error('Error di /generate-from-audio:', e.message);
    res.status(500).json({ message: e.message });
  }
});

// ===========================================
// Mulai Server
// ===========================================
app.listen(PORT, () => {
  console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
  console.log(`Model Gemini yang digunakan: ${GEMINI_MODEL}`);
});