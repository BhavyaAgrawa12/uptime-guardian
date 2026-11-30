# 2. Oracle Cloud

[Previous](01-github-and-ssh.md) | [Setup overview](../README.md)

## Prepare Oracle Cloud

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

## Create the Ubuntu VPS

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

**Next:** [3. Connect and install](03-connect-and-install.md)
