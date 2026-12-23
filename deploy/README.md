# Putting Autoverse on AWS

One Lightsail server runs the website and the API behind Caddy, which handles HTTPS. A Lightsail database keeps accounts and bookings, and Amazon SES sends the emails. Each push to `main` is tested on GitHub, then goes live.

Nothing goes live until you set `DEPLOY_ENABLED` in step 7. Before that, a push only runs the tests.

## 1. AWS account

Create the account, turn on two-step sign-in (MFA) for it, and set a budget alert under **Billing > Budgets**. If you choose the free plan, note when it ends: AWS closes the account then unless you upgrade.

Use one region for everything. These files assume Mumbai (`ap-south-1`).

## 2. Database

In Lightsail, open **Databases > Create database**:

- PostgreSQL 17 (the version the tests use), or the newest offered
- Database name `autoverse`
- Leave **Public mode** off, so only your own Lightsail servers can reach it

Note the endpoint, user name and password.

## 3. Server

1. **Create instance**: Linux, **Ubuntu 24.04**, 2 GB memory, same region as the database.
2. **Networking**: attach a static IP. Allow ports 22, 80 and 443 (TCP). Port 443 UDP is optional and makes pages load faster.

## 4. Domain

At your domain seller, add two **A** records pointing to the static IP: one for `yourdomain.com` and one for `www`.

## 5. Email

In Amazon SES, same region:

1. Verify your domain by adding the DNS records it shows you.
2. **Request production access**. Until AWS approves it, emails only reach addresses you have verified.
3. **SMTP settings > Create SMTP credentials**. Save the user name and password.

## 6. Prepare the server

Download the server's SSH key from Lightsail. Then, in PowerShell in the project folder:

```powershell
scp -i C:\path\to\lightsail-key.pem -r deploy ubuntu@YOUR_IP:setup
```

```powershell
ssh -i C:\path\to\lightsail-key.pem ubuntu@YOUR_IP
```

On the server:

```sh
bash setup/setup-server.sh
nano /opt/autoverse/.env   # fill in the domain, database, email and owner account
exit
```

## 7. Connect GitHub

Make a separate key for GitHub (press Enter when asked for a passphrase):

```powershell
ssh-keygen -t ed25519 -f "$HOME\.ssh\autoverse_deploy"
```

Add the contents of `autoverse_deploy.pub` as a new line in `~/.ssh/authorized_keys` on the server.

To get the server's identity, run this **on the server**, so nobody in between can fake it:

```sh
echo "YOUR_IP $(cut -d' ' -f1,2 /etc/ssh/ssh_host_ed25519_key.pub)"
```

In the GitHub repository, open **Settings > Secrets and variables > Actions**:

| Kind | Name | Value |
|---|---|---|
| Secret | `SERVER_SSH_KEY` | Contents of `autoverse_deploy` (the file without `.pub`) |
| Variable | `SERVER_HOST` | The static IP |
| Variable | `SERVER_KNOWN_HOSTS` | The line printed above |
| Variable | `DOMAIN` | `yourdomain.com` |
| Variable | `DEPLOY_ENABLED` | `true` (add this last) |

Then open **Actions > Test and deploy > Run workflow**.

## 8. Before you tell anyone about it

- Sign in as the owner, then delete `ADMIN_PASSWORD` from `/opt/autoverse/.env`.
- Test sign-up, a booking, the emails and a password reset.
- Replace the sample details in `frontend/src/config/business.json`.
- Replace the BMW M5 model: its license doesn't allow commercial use.
- Practice restoring the database from a backup once, so you know it works.

## Everyday use

Run these on the server, in `/opt/autoverse`:

| To | Run |
|---|---|
| See messages from the site | `docker compose logs --tail 100 app` |
| Apply a change to `.env` | `docker compose up -d` |
| Go back to the previous version | `docker tag autoverse:previous autoverse:current && docker compose up -d` |

If a new version doesn't start, the server goes back to the previous one by itself and the GitHub run shows as failed. **Database changes are not undone**, so add new columns first and remove old ones in a later update.
