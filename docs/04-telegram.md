# 4. Telegram setup

[Previous](03-connect-and-install.md) | [Setup overview](../README.md)

## Create the Telegram bot and get your chat ID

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

**Next:** [5. Start and test](05-start-and-test.md)
