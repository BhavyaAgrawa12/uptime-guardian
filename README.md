# Uptime Guardian

Self-hosted Telegram bot for website uptime checks and status-change alerts. Runs on Ubuntu with Node.js 22 and stores history locally in SQLite.

## Set up Telegram

1. Create a bot with [BotFather](https://t.me/BotFather) and save its token privately.
2. Open your bot's private chat and send a unique setup message.
3. Use the Telegram Bot API getUpdates method to find that message's numeric chat.id, or use a chat ID you already know and have verified. Keep your token out of shared logs and command history.

## Deploy on Ubuntu

Install Node.js 22 and Git, then clone your copy of this repo. Run the following commands from the checkout.

```bash
npm ci --omit=dev
getent passwd uptimeguardian >/dev/null || sudo useradd --system --no-create-home --shell /usr/sbin/nologin uptimeguardian
sudo mkdir -p /opt/uptime-guardian
sudo cp -R index.js package.json package-lock.json node_modules /opt/uptime-guardian/
sudo install -m 644 uptime-guardian.service /etc/systemd/system/uptime-guardian.service
sudo test -e /etc/uptime-guardian.env || sudo install -m 600 .env.example /etc/uptime-guardian.env
sudoedit /etc/uptime-guardian.env
```

Fill in BOT_TOKEN and ADMIN_CHAT_ID, then run:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now uptime-guardian
systemctl status uptime-guardian
```

In Telegram, try /start, then /add Example | https://example.com and /check. Use /help for commands and /manage for management buttons. The bot checks every ten minutes by default. Its SQLite database lives under /var/lib/uptime-guardian. Telegram long polling requires outbound internet access.

Keep the environment file and database outside the Git checkout.
