# 1. GitHub and SSH keys

[Setup overview](../README.md)

## Make your own GitHub copy

1. Open [the Uptime Guardian template](https://github.com/BhavyaAgrawa12/uptime-guardian).
2. Sign in to GitHub.
3. Click **Use this template**, then **Create a new repository**.
4. Under **Owner**, select your account.
5. Enter `uptime-guardian` as the repository name.
6. Choose **Public** if you want to clone it without GitHub authentication. For a private copy, [configure GitHub authentication](https://docs.github.com/en/authentication) before cloning on the VPS.
7. Click **Create repository**.
8. On your new repo, click **Code → HTTPS** and copy the clone URL.

## Create a key on Windows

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

**Next:** [2. Oracle Cloud](02-oracle-cloud.md)
