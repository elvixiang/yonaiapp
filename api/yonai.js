// Proxy Vercel: meneruskan request dari index.html ke Apps Script.
// Ganti GAS_URL dengan URL Web App dari Apps Script (Deploy > Manage deployments > Web app URL, akhiran /exec).
const GAS_URL = 'https://script.google.com/macros/s/AKfycbx4OTP6zHZB2DoSrvqWiesSJm0KMa0f_Wt96k-2lHTBCGvB3d_1pry7eANU6JATJQCn/exec';

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.status(405).json({ ok: false, error: 'Method tidak diizinkan.' });
    return;
  }
  if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(GAS_URL)) {
    res.status(200).json({ ok: false, error: 'Proxy belum diatur: isi GAS_URL di api/yonai.js.' });
    return;
  }
  const body = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {});
  try {
    const r = await fetch(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: body,
      redirect: 'follow'
    });
    const text = await r.text();
    try {
      JSON.parse(text);
    } catch (e) {
      res.status(200).json({ ok: false, error: 'Backend tidak merespons dengan benar. Cek deployment Apps Script (akses: Anyone).' });
      return;
    }
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.status(200).send(text);
  } catch (err) {
    res.status(200).json({ ok: false, error: 'Backend tidak bisa dihubungi. Coba lagi sebentar.' });
  }
};
