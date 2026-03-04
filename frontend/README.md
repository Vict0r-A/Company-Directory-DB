# Frontend Setup

## 1) Environment
Create `.env` from `.env.example`:
```bash
cp .env.example .env
```

Default:
- `VITE_API_BASE_URL=http://localhost:8080`

## 2) Run
```bash
npm run dev
```

## 3) Test
```bash
npm run test
```

## 4) Password Reset Route
The reset link from backend should target:
- `/reset-password?token=...`



email - admin@gmail.com
password - admin
