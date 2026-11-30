# 5. Start and test

[Previous](04-telegram.md) | [Setup overview](../README.md)

## Install and start the service

From the repo folder in the **VPS terminal**:

```bash
getent passwd uptimeguardian >/dev/null || sudo useradd --system --no-create-home --shell /usr/sbin/nologin uptimeguardian
sudo mkdir -p /opt/uptime-guardian
sudo cp -R index.js package.json package-lock.json node_modules /opt/uptime-guardian/
sudo install -m 644 uptime-guardian.service /etc/systemd/system/uptime-guardian.service
sudo systemctl daemon-reload
sudo systemctl enable --now uptime-guardian
systemctl is-active uptime-guardian
systemctl is-enabled uptime-guardian
```

The last two commands should print `active` and `enabled`. If not, inspect the service logs:

```bash
sudo journalctl -u uptime-guardian -n 30 --no-pager
```

## Test in Telegram

1. In your bot's private chat send `/start`. Confirm the menu appears.
2. Send `/add My Website | https://example.com`, replacing the name and URL with your website.
3. Send `/check` and confirm a status appears. Verify a working website reports `UP`.
4. Send `/status` to confirm your site is listed. Use `/help` for commands and `/manage` for management buttons.
5. To test alerts, use a test website you control. Verify it reports `UP`, temporarily make it return an HTTP error, and send `/check`. Confirm one DOWN alert. Restore the site, send `/check` again, and confirm one UP alert.

Automatic checks run every ten minutes by default. The bot uses outbound Telegram long polling. You do not need to open a public inbound bot port. SQLite data lives in `/var/lib/uptime-guardian` and survives service restarts. Back up the database and keep your token and SSH private key outside Git.

For optional private administration, [install Tailscale on the VPS](https://tailscale.com/docs/install/linux), join the same tailnet on your laptop, and verify SSH over the VPS's Tailscale IP before changing the public SSH rule.
