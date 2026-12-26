# Ishga tushirish, Deploy va Xizmat ko‘rsatish Yo‘riqnomasi

Ushbu qo‘llanma **dasturchi bo‘lmagan foydalanuvchi** uchun ham sodda va bosqichma-bosqich yozilgan.

> **XAVFSIZLIK ESLATMASI:** Maxfiy kalitlarni (`GOOGLE_CLIENT_SECRET`, `DATABASE_URL`, `SESSION_SECRET`, `S3_SECRET_ACCESS_KEY`) HECH QACHON chatga yozmang, GitHub’ga yuklamang yoki boshqa odamga yubormang. Ularni faqat hosting platformasining **Environment Variables** bo‘limiga kiriting.

---

## 1. Kerakli tashqi xizmatlar (Bepul rejalardan boshlash mumkin)

Sayt internetda 24/7 ishlashi va ma’lumotlar doimiy saqlanishi uchun quyidagilarni sozlash kerak:

1. **PostgreSQL ma’lumotlar bazasi** (masalan: Neon, Supabase yoki Railway — bepul boshlang‘ich rejalari mavjud).
   - Olinadigan qiymat: `DATABASE_URL` (`postgresql://...`).
2. **Doimiy fayl saqlash (S3-compatible Object Storage)** (masalan: Cloudflare R2 — 10 GB bepul, chiqish trafigi bepul; yoki AWS S3 / Backblaze B2).
   - Olinadigan qiymatlar: `S3_ENDPOINT`, `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_REGION`.
   - Muhim: Serverless hostingda (masalan, Vercel) lokal papka vaqtinchalik bo‘ladi, shuning uchun rasmlar va zaxira nusxalari yo‘qolmasligi uchun albatta `STORAGE_MODE="s3"` qiling!
3. **Google Cloud Console (Google OAuth 2.0)** — admin paneli va Mehmonlar kitobi uchun.
4. **Hosting platformasi** (masalan: Vercel, Railway yoki shaxsiy VPS + Docker).

---

## 2. Google OAuth 2.0 sozlash (Admin va Mehmonlar kitobi)

1. https://console.cloud.google.com saytiga kiring va yangi loyiha yarating.
2. **APIs & Services → OAuth consent screen**:
   - User Type: **External**.
   - App name: `Akmal Jaxonkulov`.
   - Support email va Developer email: `akmaljaxonkulov00@gmail.com`.
   - Scopes: `openid`, `email`, `profile`.
3. **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   - Application type: **Web application**.
   - Authorized redirect URIs ga qo‘shing:
     - Lokal uchun: `http://localhost:3000/api/auth/google/callback`
     - Production uchun: `https://SIZNING-DOMENINGIZ/api/auth/google/callback`
4. Yaratilgan **Client ID** va **Client Secret** ni hosting Environment Variables ga kiriting:
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `ADMIN_EMAIL="akmaljaxonkulov00@gmail.com"`

> Faqat `akmaljaxonkulov00@gmail.com` admin paneliga kira oladi. Boshqa Google akkauntlari server tomonidan bloklanadi.

---

## 3. Maxfiy kalitlarni yaratish

Kompyuteringiz terminalida quyidagi buyruqni ikki marta ishlating:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```
- Birinchi natijani `SESSION_SECRET` ga qo‘ying.
- Ikkinchi natijani `CRON_SECRET` ga qo‘ying.

---

## 4. Production Environment Variables ro‘yxati

Hosting paneliga (masalan Vercel → Settings → Environment Variables) quyidagilarni kiriting:

```env
NEXT_PUBLIC_SITE_URL="https://sizning-saytingiz.vercel.app"
DATABASE_MODE="postgres"
DATABASE_URL="postgresql://..."
ADMIN_EMAIL="akmaljaxonkulov00@gmail.com"
GOOGLE_CLIENT_ID="..."
GOOGLE_CLIENT_SECRET="..."
SESSION_SECRET="..."
CRON_SECRET="..."
STORAGE_MODE="s3"
S3_ENDPOINT="https://..."
S3_REGION="auto"
S3_BUCKET="akmal-archive"
S3_ACCESS_KEY_ID="..."
S3_SECRET_ACCESS_KEY="..."
S3_PUBLIC_BASE_URL=""
S3_BACKUP_PREFIX="backups/"
```

---

## 5. Ma’lumotlar bazasi migratsiyasi

`DATABASE_URL` sozlangandan so‘ng bir marta ishlating:
```bash
npm run db:push
```
Shuningdek, ilova birinchi ishga tushganda barcha jadvallarni `CREATE TABLE IF NOT EXISTS` orqali xavfsiz tekshirib yaratadi.

---

## 6. Kunlik avtomatik zaxira nusxasi (Backup)

`vercel.json` faylida har kuni UTC **03:00** da `/api/cron/backup` manzilini chaqiradigan cron tayyorlangan.
Boshqa hostingda (yoki cron-job.org da) quyidagi so‘rovni har kunga rejalashtiring:
- Method: `POST`
- URL: `https://SIZNING-DOMENINGIZ/api/cron/backup`
- Header: `Authorization: Bearer SIZNING_CRON_SECRET`

**Ma’lumotlarni tiklash (Restore):**
1. `/admin?tab=backups` sahifasiga kiring.
2. Kerakli zaxira nusxasi yonidagi **Tiklash** tugmasini bosing.
3. Tizim avtomatik ravishda hozirgi holatdan **pre_restore** xavfsiz nusxa oladi.
4. Tasdiqlash uchun `TIKLASH` so‘zini yozing.

**Ko‘chirish (Portability):**
- Istalgan vaqtda **JSON Eksport** tugmasi orqali barcha maqolalar, she’rlar, kitoblar, yutuqlar, sozlamalar va izohlarni yuklab olishingiz mumkin.
- `Dockerfile` orqali saytni istalgan VPS, Railway yoki Render serveriga bog‘liq bo‘lmasdan ko‘chirish mumkin.

---

## 7. O‘z domeningizni ulash

1. Hosting panelida (masalan Vercel → Settings → Domains) domeningizni qo‘shing.
2. Domen registratorida ko‘rsatilgan `A` yoki `CNAME` DNS yozuvlarini kiriting.
3. `NEXT_PUBLIC_SITE_URL` qiymatini yangi domenga o‘zgartiring (`https://akmaljaxonkulov.uz`).
4. Google Cloud Console → OAuth Credentials ga yangi redirect URI qo‘shing:
   `https://akmaljaxonkulov.uz/api/auth/google/callback`
5. Saytni qayta deploy qiling.

---

## 8. Saytni yangilash

Yangi kod GitHub’ga push qilinganda hosting avtomatik build va deploy qiladi. `DATABASE_URL` va `STORAGE_MODE="s3"` sozlangan bo‘lsa, barcha ma’lumotlar, rasmlar va izohlar saqlanib qoladi.
