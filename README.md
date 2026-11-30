# Uptime Guardian

Self-hosted Telegram bot for website uptime checks and status-change alerts. Runs on Ubuntu with Node.js 22 and stores history locally in SQLite.

## From GitHub template to a live bot

```mermaid
flowchart TD
    A[Use this template on GitHub] --> B[Create an Ubuntu VPS and add your SSH public key]
    B --> C[SSH into the VPS and install Node.js 22 and Git]
    C --> D[Clone your repo and install dependencies]
    E[Create a Telegram bot with BotFather] --> F[Get bot token and private chat ID]
    D --> G[Configure the service on the VPS]
    F --> G
    G --> H[Start systemd service and enable at boot]
    H --> I[Send /start, /add and /check in Telegram]
    I --> J[VPS checks websites every 10 minutes]
    J --> K[Telegram alert when status changes]
```

### Prepare the VPS

1. In your cloud console, create an Ubuntu 24.04 instance. If using Oracle Cloud with a zero-cost budget, check the **Always Free-eligible** shape, home region, and remaining boot-volume allowance before creating it.
2. Upload your SSH **public key** when creating the instance. If needed, generate a key on your laptop with `ssh-keygen -t ed25519`. Keep the private key on your laptop and use only the `.pub` file in your cloud console.
3. Sign in from your laptop with `ssh ubuntu@YOUR_VPS_IP`. This assumes the default Ubuntu username and the default SSH key path. Add `-i PATH_TO_PRIVATE_KEY` if you chose a custom path. Tailscale is optional for private administration.
4. Inside the VPS, install [Node.js 22](https://github.com/nodesource/distributions#installation-instructions-deb) and Git (`sudo apt update && sudo apt install -y git`). Verify with `node --version` and `git --version`.
5. On GitHub select **Use this template → Create a new repository**. On the VPS run `git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git`, then `cd YOUR_REPO`. If your copy is private, configure GitHub authentication before cloning.

The VPS runs the bot continuously. Telegram long polling uses outbound internet access. Your laptop can be off once systemd is running.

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
