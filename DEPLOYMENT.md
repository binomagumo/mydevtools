# Deployment

The site runs on the InterServer Ubuntu 24.04 VPS using Docker Compose. GitHub Actions verifies each release, sends the source archive over SSH, builds containers on the VPS, and waits for health checks. Caddy serves HTTPS and redirects www to the root domain. Namecheap manages the domain DNS.

## VPS setup

In InterServer, open my.interserver.net, select VPS, then open your Ubuntu server's management/details page and copy its public IPv4. From PowerShell at the repository root, upload and run the bootstrap script using your initial administrator account:

    $VpsIp = "135.126.195.164"
    $AdminUser = "YOUR_INITIAL_ADMIN_USER"
    scp .\deploy\bootstrap-ubuntu.sh ($AdminUser + "@" + $VpsIp + ":/tmp/bootstrap-ubuntu.sh")
    ssh ($AdminUser + "@" + $VpsIp) "sudo bash /tmp/bootstrap-ubuntu.sh"

The script installs Docker Engine and Compose and creates the devstoolbox-deploy account under /opt/devstoolbox. It does not change SSH or firewall settings.

This KVM VPS does not expose the dedicated-server hardware firewall controls in the InterServer portal; manage any firewall rules inside Ubuntu. The bootstrap script does not change SSH or firewall settings. If UFW is active, make sure SSH (TCP 22), HTTP (TCP 80), and HTTPS (TCP 443) remain allowed. Docker-published ports may bypass UFW. The deploy account has Docker access, which is effectively administrator access.

## SSH and GitHub

Create a dedicated key on Windows:

    ssh-keygen -t ed25519 -C "devstoolbox GitHub deploy" -f "$env:USERPROFILE\.ssh\devstoolbox-deploy"

Add the public key from PowerShell (the public key is safe to share) after bootstrap:

    Get-Content "$env:USERPROFILE\.ssh\devstoolbox-deploy.pub" | ssh ($AdminUser + "@" + $VpsIp) "sudo install -d -o devstoolbox-deploy -g devstoolbox-deploy -m 700 /home/devstoolbox-deploy/.ssh && sudo tee /home/devstoolbox-deploy/.ssh/authorized_keys >/dev/null && sudo chown devstoolbox-deploy:devstoolbox-deploy /home/devstoolbox-deploy/.ssh/authorized_keys && sudo chmod 600 /home/devstoolbox-deploy/.ssh/authorized_keys"

Verify the VPS SSH host-key fingerprint on the server with sudo ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub. On Windows, scan and compare it before saving the known-hosts line:

    ssh-keyscan -p 22 $VpsIp | Tee-Object "$env:TEMP\devstoolbox-known-hosts"
    ssh-keygen -lf "$env:TEMP\devstoolbox-known-hosts"

Use the verified known-hosts line in GitHub. For a nonstandard SSH port, pass that same port to ssh-keyscan.

In GitHub repository Settings → Secrets and variables → Actions, create these secrets:
- VPS_HOST: the VPS public IPv4
- VPS_USER: devstoolbox-deploy
- VPS_SSH_KEY: the dedicated private key; never commit or share it
- VPS_KNOWN_HOSTS: the verified server host-key line

Create these repository variables:
- VPS_SSH_PORT: 22 (or your SSH port)
- NEXT_PUBLIC_GA_ID: optional GA4 Measurement ID beginning G-
- PRODUCTION_DEPLOY_ENABLED: true only after server, SSH, firewall, and DNS are configured

A push to main or manual Run workflow on main deploys after CI passes. The old release remains available and is restored if the new release fails health checks.

## Namecheap DNS

In Namecheap open Domain List → Manage → Advanced DNS. Set an A Record for `@` to `135.126.195.164` and a CNAME Record for `www` to `devstoolbox.online`. Remove or edit only conflicting records for `@` and `www`; preserve MX and TXT records. DNS propagation can take up to 24 hours. Once the name resolves to the VPS and ports 80/443 are reachable, Caddy obtains and renews HTTPS certificates.

## GA4

In Google Analytics open Admin → Data streams → the Web stream, then copy its Measurement ID beginning G-. Create a web stream for https://devstoolbox.online if one does not exist. Save the ID as NEXT_PUBLIC_GA_ID in GitHub Actions variables, then deploy.

The site loads Google Analytics only after a visitor accepts. Choices are stored in the browser and can be changed using Privacy settings. Page views and paths are tracked with query strings omitted; tool inputs, tokens, API bodies, and generated results are not tracked. With no Measurement ID, analytics stays disabled.

After deployment, check /healthz and /api-proxy/api/health on the public domain.
