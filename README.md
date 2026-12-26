# Akmal Jaxonkulov | Hayot, tafakkur va ijod

> “Bu mening hayot yo‘lim, tafakkurim, ijodim, izlanishlarim va kelajak sari bosayotgan qadamlarimning raqamli tarixidir.”

Zamonaviy, xavfsiz, uch tilli (`O‘zbekcha`, `Русский`, `English`), doimiy **PostgreSQL** ma’lumotlar bazasiga asoslangan shaxsiy veb-sayt va raqamli arxiv.

## Tanlangan texnologiyalar va sabablari
- **Next.js 15 (App Router) + TypeScript**: Tez yuklanish, SEO (SSR/metadata/sitemap), kuchli type safety.
- **Tailwind CSS v4 + Cormorant Garamond & Inter**: Premium qora-oltin (obsidian & gold) estetikasi, Lotin va Kirill alifbolari uchun mukammal tipografika.
- **PostgreSQL + Drizzle ORM**: Doimiy, ishonchli, istalgan platformaga ko‘chiriladigan ma’lumotlar bazasi (Neon, Supabase, Railway, VPS PostgreSQL). Lokal ishlab chiqish va avtomatlashtirilgan testlar uchun diskda saqlanuvchi PGlite drayveri ham qo‘shilgan.
- **Google OAuth 2.0 + PKCE + Server DB Sessions**: Faqat `akmaljaxonkulov00@gmail.com` admin paneliga kira oladi. Mehmonlar profili yaratilmaydi — Google login faqat Mehmonlar kitobida izoh yozish uchun ishlatiladi.
- **S3-compatible Object Storage (Cloudflare R2 / AWS S3 / Supabase Storage)**: Yuklangan rasmlar, hujjatlar va zaxira nusxalari deploy/restart paytida yo‘qolmasligi uchun.
- **Sharp + sanitize-html + Zod**: Rasm optimallashtirish (WebP), SVG/xavfli fayllarni bloklash, XSS himoyasi, qat’iy server validation.

## Asosiy 12 ta bo‘lim
1. Bosh sahifa (`/[locale]`)
2. Men haqimda (`/[locale]/about`)
3. Qiziqishlarim (`/[locale]/interests`)
4. Falsafiy fikrlarim (`/[locale]/thoughts` va `/[locale]/thoughts/[slug]`)
5. She’rlarim va ijodim (`/[locale]/creations` va `/[locale]/creations/[slug]`)
6. Yutuqlarim (`/[locale]/achievements`)
7. Mening kutubxonam (`/[locale]/library`)
8. Hayotiy tamoyillarim (`/[locale]/principles`)
9. Maqsadlarim (`/[locale]/goals`)
10. Yillik sarhisob (`/[locale]/annual-reviews` va `/[locale]/annual-reviews/[year]`)
11. Fotogalereya (`/[locale]/gallery`)
12. Aloqa (`/[locale]/contact`)

Qo‘shimcha sahifalar:
- **Mehmonlar kitobi** (`/[locale]/guestbook`)
- **Maxfiylik siyosati** (`/[locale]/privacy`)
- **Foydalanish shartlari** (`/[locale]/terms`)
- **Cookie va analitika** (`/[locale]/cookies`)
- **Admin panel** (`/admin`)

## Tez ishga tushirish (Lokal)
```bash
cp .env.example .env.local
npm install
npm run dev
```
Brauzerda oching: `http://localhost:3000/uz`

## Buyruqlar
- `npm run dev` — lokal server
- `npm run build` — production build
- `npm run start` — production server
- `npm run typecheck` — TypeScript tekshiruvi
- `npm run lint` — ESLint tekshiruvi
- `npm run test` — avtomatlashtirilgan testlar (Vitest)
- `npm run db:generate` — PostgreSQL migratsiya fayllarini yaratish
- `npm run db:push` — sxemani PostgreSQL bazaga yozish

Batafsil deploy, Google OAuth, backup va domen ulash yo‘riqnomasi uchun [DEPLOYMENT.md](./DEPLOYMENT.md) faylini o‘qing.
