# Backend Setup

## 1) Environment
Copy `.env.example` values into your shell or deployment environment.

Local development defaults:
- `APP_MAIL_MOCK=true` (password reset links are logged, not emailed)

Live deployment:
- `APP_MAIL_MOCK=false`
- configure `SPRING_MAIL_HOST`, `SPRING_MAIL_PORT`, `SPRING_MAIL_USERNAME`, `SPRING_MAIL_PASSWORD`
- set `APP_FRONTEND_RESET_PASSWORD_URL` to your live frontend URL

## 2) Run
```bash
mvn spring-boot:run
```

## 3) Test
```bash
mvn test
```

## 4) Notes
- Fixed admin account is seeded and enforced by the app: `admin@gmail.com` / `admin`.
- Password reset endpoint always responds successfully for privacy; in mock mode check backend logs for reset link.
