# Deployment

The site runs on the InterServer Ubuntu 24.04 VPS using Docker Compose. GitHub Actions verifies each release, sends the source archive over SSH, builds containers on the VPS, and waits for health checks. Caddy serves HTTPS and redirects www to the root domain. Hostinger manages only the domain DNS.

## VPS setup

In InterServer, open my.interserver.net, select VPS, then open your Ubuntu server's management/details page and copy its public IPv4. From PowerShell at the repository root, upload and run the bootstrap script using your initial administrator account:

    $VpsIp = "YOUR_VPS_IPV4"
    $AdminUser = "YOUR_INITIAL_ADMIN_USER"
    scp .\deploy\bootstrap-ubuntu.sh ($AdminUser + "@" + $VpsIp + ":/tmp/bootstrap-ubuntu.sh")
    ssh ($AdminUser + "@" + $VpsIp) "sudo bash /tmp/bootstrap-ubuntu.sh"

The script installs Docker Engine and Compose and creates the mydevtools-deploy account under /opt/mydevtools. It does not change SSH or firewall settings.

Allow inbound TCP 22, 80, and 443 in InterServer's VPS firewall. UDP 443 is optional for HTTP/3. Check both the provider firewall and the server firewall. Docker-published ports may bypass UFW. The deploy account has Docker access, which is effectively administrator access.

## SSH and GitHub

Create a dedicated key on Windows:

    ssh-keygen -t ed25519 -C "mydevtools GitHub deploy" -f "$env:USERPROFILE\.ssh\mydevtools-deploy"

Add the public key from PowerShell (the public key is safe to share) after bootstrap:

    Get-Content "$env:USERPROFILE\.ssh\mydevtools-deploy.pub" | ssh ($AdminUser + "@" + $VpsIp) "sudo install -d -o mydevtools-deploy -g mydevtools-deploy -m 700 /home/mydevtools-deploy/.ssh && sudo tee /home/mydevtools-deploy/.ssh/authorized_keys >/dev/null && sudo chown mydevtools-deploy:mydevtools-deploy /home/mydevtools-deploy/.ssh/authorized_keys && sudo chmod 600 /home/mydevtools-deploy/.ssh/authorized_keys"

Verify the VPS SSH host-key fingerprint on the server with sudo ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub. On Windows, scan and compare it before saving the known-hosts line:

    ssh-keyscan -p 22 $VpsIp | Tee-Object "$env:TEMP\mydevtools-known-hosts"
    ssh-keygen -lf "$env:TEMP\mydevtools-known-hosts"

Use the verified known-hosts line in GitHub. For a nonstandard SSH port, pass that same port to ssh-keyscan.

In GitHub repository Settings → Secrets and variables → Actions, create these secrets:
- VPS_HOST: the VPS public IPv4
- VPS_USER: mydevtools-deploy
- VPS_SSH_KEY: the dedicated private key; never commit or share it
- VPS_KNOWN_HOSTS: the verified server host-key line

Create these repository variables:
- VPS_SSH_PORT: 22 (or your SSH port)
- NEXT_PUBLIC_GA_ID: optional GA4 Measurement ID beginning G-
- PRODUCTION_DEPLOY_ENABLED: true only after server, SSH, firewall, and DNS are configured

A push to main or manual Run workflow on main deploys after CI passes. The old release remains available and is restored if the new release fails health checks.

## Hostinger DNS

In Hostinger open Domains → Domain Portfolio → Manage → DNS / Nameservers. Point A records for @ and www to the InterServer public IPv4. Remove conflicting A, AAAA, or CNAME records for those two names only; preserve MX and TXT records. DNS propagation can take up to 24 hours. Once the name resolves to the VPS and ports 80/443 are reachable, Caddy obtains and renews HTTPS certificates.

## GA4

In Google Analytics open Admin → Data streams → the Web stream, then copy its Measurement ID beginning G-. Create a web stream for https://mydevtools.online if one does not exist. Save the ID as NEXT_PUBLIC_GA_ID in GitHub Actions variables, then deploy.

The site loads Google Analytics only after a visitor accepts. Choices are stored in the browser and can be changed using Privacy settings. Page views and paths are tracked with query strings omitted; tool inputs, tokens, API bodies, and generated results are not tracked. With no Measurement ID, analytics stays disabled.

After deployment, check /healthz and /api-proxy/api/health on the public domain.
