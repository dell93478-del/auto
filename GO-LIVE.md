# Putting Autoverse online

The website and its server run together as one program, with one PostgreSQL database.

## 1. Before you start

**Your business details.** Open `frontend/src/config/business.json` and replace the sample name, email, phone, currency, deposit and showrooms. Each showroom needs its time zone, for example `Asia/Kolkata`. Then change `"placeholder": true` to `false`.

**Your prices.**
- Cars: change them on the live site, under **Manage the site**. The starting prices are in `backend/prisma/seed.js`, with a copy in `frontend/src/services/fallbackData.js`.
- Custom build options: `frontend/src/config/build.js`
- Accessories: `backend/prisma/seed.js`

**Permission to use the pictures and 3D cars.** See `ASSET_MANIFEST.md`.
- BMW M5 model: its license forbids business use. Replace it, or get permission from its maker.
- Porsche cabin and Aston Martin models: the uploaders may not have had the right to share them. Replace them, or get this confirmed.
- Car and accessory photos: make sure you have the right to use them.

**The Privacy and Terms pages.** They describe how the site really works, but have a lawyer in your country check them.

## 2. Putting it on Vercel

1. In Vercel, choose **Add New > Project** and import the GitHub repository `auto`. Leave **Root Directory** at the top folder. If it asks for a framework, choose **Services**. `vercel.json` sets the rest: the website and the backend are two services on one address, with the backend under `/api`.
2. Before the first deploy, add these under **Environment Variables**, for **Production** only:

| Name | Value |
|---|---|
| `JWT_SECRET` | A random value of at least 32 characters |
| `ADMIN_EMAIL` | The email you will sign in with as the owner |
| `ADMIN_PASSWORD` | At least 12 characters. Delete it from Vercel once you can sign in |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | From your email provider |
| `EMAIL_FROM` | For example `Autoverse <no-reply@yourname.com>` |
| `OWNER_EMAIL` | Where new bookings and messages are sent |
| `CLIENT_URL` | Only once you have your own web address, for example `https://www.yourname.com` |

3. In the project's **Storage** tab, create a **Neon** Postgres database in Singapore and connect it to **Production** only. It adds `DATABASE_URL` and `DATABASE_URL_UNPOOLED` for you.
4. Redeploy. Each deploy updates the database and adds any missing cars. Later, every push to `main` goes live by itself.

Until all of these are set, the showroom works but accounts, bookings and messages are off. **Logs** in Vercel says which setting is missing.

Vercel's free Hobby plan is for personal use. A business needs a paid plan.

To use AWS instead, follow [deploy/README.md](deploy/README.md).

## 3. Try it before you tell anyone

- Create an account with your own email and check the code arrives.
- Book a test drive, then sign in as the owner and confirm it.
- Send a message from the contact page.
- Try **Forgot your password?**
- Open the site on a phone.
- Check that database backups are on.

## Running it day to day

Sign in with the owner's email and choose **Manage the site** to confirm or cancel appointments, read messages, and change prices and stock.
