# Uptime Guardian

A self-hosted Telegram bot that checks websites every 10 minutes and sends an alert when a website goes down or recovers. The bot runs on an Ubuntu VPS, so you can turn off your laptop after setup.

## Setup map

```mermaid
flowchart TD
    A["Windows: create SSH key"] --> B["Oracle: create network and Ubuntu VPS"]
    B --> C["Windows: SSH into VPS"]
    D["GitHub: create your copy from template"] --> E["VPS: install Node.js and clone your copy"]
    C --> E
    F["Telegram: create bot and send a pairing message"] --> G["VPS: save token and find chat ID"]
    E --> H["VPS: install and start systemd service"]
    G --> H
    H --> I["Telegram: add website and verify first check"]
```

Commands below specify where to run them. **PowerShell** means your Windows laptop. **VPS terminal** means the Ubuntu shell you open with SSH. Run one command at a time. Replace values like `YOUR_VPS_IP` with your own values.

## Jump to a step

1. [Make your GitHub copy](#1-make-your-own-github-copy)
2. [Create an SSH key on Windows](#2-create-a-key-on-windows)
3. [Check Oracle quota and set up the network](#3-prepare-oracle-cloud)
4. [Create the Ubuntu VPS](#4-create-the-ubuntu-vps)
5. [Connect to the VPS](#5-open-the-vps-terminal)
6. [Install Node.js and download the bot](#6-install-nodejs-and-download-the-bot)
7. [Create the Telegram bot and get your chat ID](#7-create-the-telegram-bot-and-get-your-chat-id)
8. [Start the service](#8-install-and-start-the-service)
9. [Test the bot and alerts](#9-test-in-telegram)

---

## 1. Make your own GitHub copy

1. Open [the Uptime Guardian template](https://github.com/BhavyaAgrawa12/uptime-guardian).
2. Sign in to GitHub.
3. Click **Use this template**, then **Create a new repository**.
4. Under **Owner**, select your account.
5. Enter `uptime-guardian` as the repository name.
6. Choose **Public** if you want to clone it without GitHub authentication. For a private copy, [configure GitHub authentication](https://docs.github.com/en/authentication) before cloning on the VPS.
7. Click **Create repository**.
8. On your new repo, click **Code → HTTPS** and copy the clone URL.

---

## 2. Create a key on Windows

1. Open **Windows PowerShell**.
2. Run:

   ```powershell
   ssh-keygen -t ed25519 -f "$env:USERPROFILE\.ssh\uptime-guardian"
   ```

3. If it asks to overwrite a key, type **n** to keep the existing key.
4. For a new key, enter a passphrase twice. Keep the passphrase and private key backed up securely.
5. Run the following to confirm the public key exists:

   ```powershell
   Get-Item "$env:USERPROFILE\.ssh\uptime-guardian.pub"
   ```

The `.pub` file is the one you upload to Oracle. The file without `.pub` stays on your computer and is used for SSH login.

---

## 3. Prepare Oracle Cloud

1. Sign in to [Oracle Cloud Console](https://cloud.oracle.com/).
2. Select your tenancy's **home region** from the region menu at the top. Your home region may differ from the one in someone else's guide.
3. For a zero-cost setup, check [Always Free eligibility](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm).
4. Search Oracle Console for **Limits, quotas and usage**.
5. Open it and click **Edit filters**.
6. Select **Block Volume** as the service and select your home region as the scope. Choose the root compartment and apply the filters.
7. Find **Free Tier Volume Quota (GB) in the Region**. Check that **Available** can cover a new default boot volume, approximately **47 GB**. Check existing compute usage too. Always Free compute and storage allowances are shared with resources you already have.

### Create or select a public subnet

If you already have a VCN with a working public subnet, use it. To create one:

1. Open **☰ → Networking → Virtual cloud networks**.
2. Select your intended compartment, typically **root** for a first setup.
3. Click **Start VCN Wizard**.
4. Choose **Create VCN with Internet Connectivity** and start the wizard.
5. Enter `uptime-guardian-vcn` as the VCN name.
6. Keep the suggested CIDR ranges if they do not overlap a network you already use.
7. Click **Next** and review the resources.
8. Click **Create**. When provisioning completes, click **View virtual cloud network**.
9. Open **Subnets** and note the name of the **public** subnet.
10. Open that subnet's route table. Verify there is a route for `0.0.0.0/0` to an **Internet Gateway**.
11. On the subnet page, open its **Security lists**, then open the attached security list and go to **Ingress rules**.
12. Find the public IPv4 address of the network your Windows laptop is using. For a restricted SSH rule, click **Add Ingress Rules** and set **Source type** to CIDR, **Source CIDR** to your public IPv4 followed by `/32`, **IP protocol** to TCP, **Source port range** to All, and **Destination port range** to `22`. Keep the rule stateful and save it.
13. On a dedicated new network, remove any broader SSH rule such as TCP 22 from `0.0.0.0/0` after adding your narrower rule. On a shared subnet, review who relies on the rule before editing it. Retain the egress rules needed for software downloads, Telegram, and website checks.

See [Oracle's VCN wizard guide](https://docs.oracle.com/en-us/iaas/Content/Network/Tasks/quickstartnetworking.htm). If your ISP changes your public IP later, update the SSH source rule or use an already configured private route such as Tailscale.

---

## 4. Create the Ubuntu VPS

1. In Oracle Console, open **☰ → Compute → Instances**.
2. Choose the same compartment as your network.
3. Click **Create instance**.
4. Set **Name** to `uptime-guardian`.
5. Under **Placement**, choose an availability domain.
6. Under **Image and shape**, click **Change image**.
7. Select **Ubuntu**, then **Canonical Ubuntu 24.04**. Click **Select image**.
8. Click **Change shape**. Choose **VM.Standard.E2.1.Micro** if it is shown as **Always Free-eligible** and is within your available quota. Select the shape. Keep the default on-demand capacity type. If Oracle reports insufficient capacity, try another available domain that offers that shape or wait for capacity.
9. Click **Next**. Keep the default security settings for this basic setup.
10. Click **Next** to open **Networking**.
11. Select your existing VCN and its **public subnet**.
12. Turn on **Automatically assign public IPv4 address**.
13. Under **Add SSH keys**, choose **Upload public key file (.pub)**.
14. In the Windows file picker, enter `%USERPROFILE%\.ssh\uptime-guardian.pub` and open it.
15. Click **Next** to open **Storage**.
16. Keep the default boot volume size and encryption settings. Leave additional volumes empty.
17. Click **Next** and review the Ubuntu image, shape, subnet, IP, key and storage. **View estimated cost** can show prices before free allowances. Confirm eligibility and remaining quota before submitting.
18. Click **Create**. Wait until the state changes to **Running**.
19. Open **Details**, look under **Instance access**, and copy **Public IP address**.

See [Oracle's instance launch documentation](https://docs.oracle.com/en-us/iaas/Content/Compute/Tasks/launchinginstance.htm).

---

## 5. Open the VPS terminal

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

---

## 6. Install Node.js and download the bot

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

---

## 7. Create the Telegram bot and get your chat ID

1. In Telegram or [Telegram Web](https://web.telegram.org/), open the verified [@BotFather](https://t.me/BotFather).
2. Send `/newbot`.
3. Enter a display name, such as `Uptime Guardian`.
4. Enter a unique username ending in `bot`.
5. Copy the **HTTP API token** BotFather sends. Keep it private.
6. On the VPS, still inside the repo, create the config file and open it:

   ```bash
   sudo test -e /etc/uptime-guardian.env || sudo install -m 600 .env.example /etc/uptime-guardian.env
   sudo nano /etc/uptime-guardian.env
   ```

7. Paste your real token after `BOT_TOKEN=`. Leave `ADMIN_CHAT_ID=` empty and keep `CHECK_INTERVAL_MINUTES=10`.
8. Press **Ctrl+O**, **Enter**, then **Ctrl+X** to save and exit.
9. In the VPS terminal, run `openssl rand -hex 8`. Copy the random text it prints.
10. Open the new bot's **private chat** from BotFather's link. Tap **Start**, then send that random text as a separate message.
11. In the VPS terminal, paste the whole block below. At the `Pairing message:` prompt, paste the exact text you sent and press **Enter**. The script reads the token from the protected file and prints the matching numeric chat ID.

   ```bash
   read -r -p "Pairing message: " pairing
   sudo node --env-file=/etc/uptime-guardian.env --input-type=module - "$pairing" <<'JS'
   try {
     const token = process.env.BOT_TOKEN;
     const response = await fetch('https://api.telegram.org/bot' + token + '/getUpdates', {
       signal: AbortSignal.timeout(10000),
     });
     if (!response.ok) throw new Error('Telegram HTTP ' + response.status);
     const { result } = await response.json();
     const ids = new Set(result.filter(({ message }) =>
       message?.chat?.type === 'private' && message.text === process.argv[2]
     ).map(({ message }) => message.chat.id));
     if (ids.size !== 1) throw new Error('Expected exactly one matching private chat. Send a fresh pairing message and retry.');
     console.log([...ids][0]);
   } catch (error) {
     console.error(error.message);
     process.exitCode = 1;
   }
   JS
   ```

12. Run `sudo nano /etc/uptime-guardian.env` again. Paste the number after `ADMIN_CHAT_ID=`.
13. Save with **Ctrl+O → Enter → Ctrl+X**. A Telegram HTTP 401 during pairing means you should recheck the token. HTTP 409 can mean another process is polling the same bot or a webhook is configured. Do the pairing with this service stopped.

---

## 8. Install and start the service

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

---

## 9. Test in Telegram

1. In your bot's private chat send `/start`. Confirm the menu appears.
2. Send `/add My Website | https://example.com`, replacing the name and URL with your website.
3. Send `/check` and confirm a status appears. Verify a working website reports `UP`.
4. Send `/status` to confirm your site is listed. Use `/help` for commands and `/manage` for management buttons.
5. To test alerts, use a test website you control. Verify it reports `UP`, temporarily make it return an HTTP error, and send `/check`. Confirm one DOWN alert. Restore the site, send `/check` again, and confirm one UP alert.

Automatic checks run every ten minutes by default. The bot uses outbound Telegram long polling. You do not need to open a public inbound bot port. SQLite data lives in `/var/lib/uptime-guardian` and survives service restarts. Back up the database and keep your token and SSH private key outside Git.

For optional private administration, [install Tailscale on the VPS](https://tailscale.com/docs/install/linux), join the same tailnet on your laptop, and verify SSH over the VPS's Tailscale IP before changing the public SSH rule.
