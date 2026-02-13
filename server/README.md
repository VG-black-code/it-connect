# Auth demo server

This small Express server supports server-side signup/login and reset via OTP sent by email or SMS.

Quick start

1. Install dependencies

   npm install

2. Copy `.env.example` to `.env` and fill provider credentials if you want real email/SMS sending. If you do not provide SMTP/Twilio settings, the server will return the OTP in the response (demo mode).

3. Start server

   npm start

4. In the React app, set `REACT_APP_API_URL` to the server URL (for example `http://localhost:4000`) and restart the React dev server.

Endpoints

- POST /api/signup { email, password, name, phone }
- POST /api/login { email, password }
- POST /api/request-reset { email?, phone? } -> returns token and may also include otp when demo fallback
- POST /api/reset { token, otp, newPassword }

Storage

This server stores users and tokens in `server/data.json` (simple file storage) and is NOT suitable for production.

Security

This is a demo server. For production use a real database, hash passwords (bcrypt), set token expiry, and secure environment variables.
