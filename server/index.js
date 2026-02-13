/* Minimal Express server to support auth demo
   - Stores users and reset tokens in server/data.json (simple file storage)
   - Supports sending OTP via SMTP (nodemailer) or Twilio SMS when configured via .env
   - If no provider credentials are provided, returns OTP in response (demo fallback)
*/

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const bodyParser = require('body-parser');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

const DATA_FILE = path.join(__dirname, 'data.json');
function readData() {
  try { return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8') || '{}'); } catch(e){ return { users: [], tokens: {} }; }
}
function writeData(d){ fs.writeFileSync(DATA_FILE, JSON.stringify(d, null, 2)); }

// simple init
if (!fs.existsSync(DATA_FILE)) writeData({ users: [], tokens: {} });

const nodemailer = require('nodemailer');
let transporter = null;
if (process.env.SMTP_HOST && process.env.SMTP_USER) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587,
    secure: false,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
  });
}

let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
  const Twilio = require('twilio');
  twilioClient = Twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
}

function generateToken(){ return Math.random().toString(36).slice(2,12); }
function generateOtp(){ return String(Math.floor(100000 + Math.random()*900000)); }

app.post('/api/signup', (req, res) => {
  const { email, password, name, phone } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });
  const data = readData();
  if (data.users.find(u => u.email === email)) return res.status(409).json({ error: 'exists' });
  const pwHash = Buffer.from(password).toString('base64');
  const profile = { email, name: name||email.split('@')[0], phone: phone||'', avatar: null, metrics: {} };
  data.users.push({ email, passwordHash: pwHash, profile });
  writeData(data);
  return res.json({ ok: true, profile });
});

app.post('/api/login', (req, res) => {
  const { email, password } = req.body;
  const data = readData();
  const u = data.users.find(x => x.email === email);
  if (!u) return res.status(401).json({ error: 'invalid' });
  const pwHash = Buffer.from(password).toString('base64');
  if (u.passwordHash !== pwHash) return res.status(401).json({ error: 'invalid' });
  return res.json({ ok: true, profile: u.profile });
});

app.post('/api/request-reset', async (req, res) => {
  const { email, phone } = req.body;
  const contact = (email||phone||'').trim();
  if (!contact) return res.status(400).json({ error: 'email or phone required' });
  const data = readData();
  const found = data.users.find(u => u.email === email || u.profile?.phone === phone);
  const token = generateToken();
  const otp = generateOtp();
  data.tokens[token] = { contact, otp, created: Date.now() };
  writeData(data);

  // try to send via email if email provided and transporter exists
  if (email && transporter) {
    try {
      const from = process.env.EMAIL_FROM || 'no-reply@example.com';
      await transporter.sendMail({ from, to: email, subject: 'Your reset OTP', text: `Use OTP ${otp} to reset your password. Or open ${process.env.APP_URL || 'http://localhost:3000'}/reset?token=${token}` });
      return res.json({ ok: true, token, sent: true, method: 'email' });
    } catch (e) {
      console.warn('email send failed', e);
    }
  }

  // try Twilio if phone and client available
  if (phone && twilioClient && process.env.TWILIO_FROM_PHONE) {
    try {
      await twilioClient.messages.create({ body: `Your OTP: ${otp}`, from: process.env.TWILIO_FROM_PHONE, to: phone });
      return res.json({ ok: true, token, sent: true, method: 'sms' });
    } catch (e) {
      console.warn('sms send failed', e);
    }
  }

  // fallback: return OTP in response (demo)
  return res.json({ ok: true, token, otp, sent: false, demo: true });
});

app.post('/api/reset', (req, res) => {
  const { token, otp, newPassword } = req.body;
  if (!token || !otp || !newPassword) return res.status(400).json({ error: 'token, otp and newPassword required' });
  const data = readData();
  const entry = data.tokens[token];
  if (!entry) return res.status(400).json({ error: 'invalid token' });
  if (String(entry.otp) !== String(otp)) return res.status(400).json({ error: 'invalid otp' });
  // find user by contact
  const contact = entry.contact;
  const user = data.users.find(u => u.email === contact || u.profile?.phone === contact);
  if (!user) return res.status(400).json({ error: 'user not found' });
  user.passwordHash = Buffer.from(newPassword).toString('base64');
  delete data.tokens[token];
  writeData(data);
  return res.json({ ok: true });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log('Auth demo server listening on', PORT));
