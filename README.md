# Uptime Guardian

A self-hosted Telegram bot that checks your websites every 10 minutes and alerts you when they go down or recover. It runs on your Ubuntu VPS, so you can switch off your laptop after setup.

## Setup guide

```mermaid
flowchart LR
    A["GitHub and SSH key"] --> B["Oracle Cloud VPS"]
    B --> C["Install the bot"]
    C --> D["Connect Telegram"]
    D --> E["Start and test"]
```

Follow one page at a time. Each page links to the next.

| Step | Where | What you do |
| --- | --- | --- |
| [1. GitHub and SSH keys](docs/01-github-and-ssh.md) | GitHub and Windows | Make a copy of the project and create an SSH key. |
| [2. Oracle Cloud](docs/02-oracle-cloud.md) | Oracle Console | Check Always Free quota and create an Ubuntu VPS. |
| [3. Connect and install](docs/03-connect-and-install.md) | Windows, then Ubuntu | Open the VPS terminal, install Node.js 22, and download the bot. |
| [4. Telegram setup](docs/04-telegram.md) | Telegram and Ubuntu | Create your bot and configure its token and admin chat ID. |
| [5. Start and test](docs/05-start-and-test.md) | Ubuntu and Telegram | Enable the service, add a website, and verify alerts. |

**Start here:** [Make your GitHub copy](docs/01-github-and-ssh.md).

Keep your SSH private key and Telegram token private. Commands specify where to run them. Replace placeholders like `YOUR_VPS_IP` with your own values.
