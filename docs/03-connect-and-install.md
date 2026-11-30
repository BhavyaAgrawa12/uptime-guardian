# 3. Connect and install

[Previous](02-oracle-cloud.md) | [Setup overview](../README.md)

## Open the VPS terminal

On **Windows PowerShell**, run this with your VPS public IP:

```powershell
ssh -o IdentitiesOnly=yes -i "$env:USERPROFILE\.ssh\uptime-guardian" ubuntu@YOUR_VPS_IP
```

On the first connection, compare the displayed host fingerprint with your instance's SSH host key fingerprint. If unsure, use an [OCI console connection](https://docs.oracle.com/en-us/iaas/Content/Compute/References/serialconsole.htm) to verify it before accepting. Enter the key passphrase if prompted.

In the **VPS terminal** run:

```bash
whoami
hostname
```

Expected output is `ubuntu` and your instance hostname. A timeout usually means you should check the instance state, public IP and subnet ingress rule. `Permission denied (publickey)` means you should check the username and key pair.

## Install Node.js and download the bot

In the **VPS terminal**, run each command:

```bash
sudo apt update
sudo apt install -y curl git
curl -fsSL https://deb.nodesource.com/setup_22.x -o nodesource_setup.sh
sudo bash nodesource_setup.sh
sudo apt install -y nodejs
node --version
npm --version
```

Confirm Node prints `v22.x.x`. Then clone the HTTPS URL copied in step 1:

```bash
git clone https://github.com/YOUR_USERNAME/uptime-guardian.git
cd uptime-guardian
npm ci --omit=dev
```

Use your actual repo URL and folder name if you chose a different name.

**Next:** [4. Telegram setup](04-telegram.md)
