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

## 2. Putting it on a server

Follow [deploy/README.md](deploy/README.md). It covers the AWS server, database, web address and email, step by step.

If a setting is missing, the site won't start, and its log says which one.

## 3. Try it before you tell anyone

- Create an account with your own email and check the code arrives.
- Book a test drive, then sign in as the owner and confirm it.
- Send a message from the contact page.
- Try **Forgot your password?**
- Open the site on a phone.
- Check that database backups are on.

## Running it day to day

Sign in with the owner's email and choose **Manage the site** to confirm or cancel appointments, read messages, and change prices and stock.
