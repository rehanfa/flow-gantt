# FlowGantt — Deployment Guide

This document describes how to deploy FlowGantt on a server using Docker and Docker Compose, plus server readiness steps.

---

## 1. Server readiness

### 1.1 Minimum requirements

- **OS:** Linux (Ubuntu 20.04+ or similar recommended)
- **RAM:** 512 MB minimum, 1 GB recommended
- **Disk:** 500 MB free for image and build cache
- **Docker:** 20.10+
- **Docker Compose:** 2.0+ (Compose V2)

### 1.2 Install Docker and Docker Compose

**Ubuntu/Debian:**

```bash
# Update and install prerequisites
sudo apt-get update
sudo apt-get install -y ca-certificates curl gnupg

# Add Docker's official GPG key and repo
sudo install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
sudo chmod a+r /etc/apt/keyrings/docker.gpg
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null

# Install Docker Engine and Compose plugin
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin

# Add your user to docker group (optional, to run without sudo)
sudo usermod -aG docker $USER
# Log out and back in for group change to apply
```

**Verify:**

```bash
docker --version
docker compose version
```

### 1.3 Firewall (if enabled)

Allow HTTP (and optionally HTTPS) to the host:

```bash
# Allow port 8080 (or your chosen host port)
sudo ufw allow 8080/tcp
sudo ufw reload
# Or for port 80:
# sudo ufw allow 80/tcp
```

### 1.4 Optional: reverse proxy (HTTPS)

For production with a domain and HTTPS, put Nginx or Caddy in front of the app and proxy to the container (e.g. `http://127.0.0.1:8080`). Configure SSL (e.g. Let’s Encrypt) on the reverse proxy.

---

## 2. Dev vs production mode

| Mode | Use case | How to run | Access |
|------|----------|------------|--------|
| **Dev** | Quick testing, internal use | `docker compose up -d` | `http://<server>:8080` |
| **Production** | Public HTTPS on port 80/443 | `docker compose -f docker-compose.prod.yml up -d` + Nginx (Section 6) | `https://demo.ganttflow.io` or `https://demo.ganttflow.app` |

- **Dev:** Uses `docker-compose.yml` only. App is exposed on port **8080** over HTTP.
- **Production:** Use **only** `docker-compose.prod.yml` (do not combine with the base file). It binds the app to **127.0.0.1:8080**. Then put Nginx in front for HTTPS on ports 80 and 443 (see Section 6).

To switch from dev to production (or back), bring the current stack down, then start the other:

```bash
# Switch to dev
docker compose -f docker-compose.prod.yml down   # if currently in production
docker compose up -d

# Switch to production (then configure Nginx + SSL as in Section 6)
docker compose down   # if currently in dev
docker compose -f docker-compose.prod.yml up -d
```

---

## 3. Deploy with Docker Compose

### 3.1 Get the application on the server

**Option A — Git (recommended):**

```bash
cd /opt  # or your preferred directory
sudo git clone <your-repo-url> flow-gantt
cd flow-gantt
```

**Option B — Upload:**

- Zip the project (excluding `node_modules` and `dist`), upload to the server, then unzip and `cd` into the project directory.

### 3.2 Build and run

```bash
# From the project root (where docker-compose.yml and Dockerfile are)
docker compose build --no-cache
docker compose up -d
```

### 2.3 Check that it’s running

```bash
docker compose ps
curl -s -o /dev/null -w "%{http_code}" http://localhost:8080
# Expect 200
```

Open in a browser: `http://<server-ip>:8080`.

---

## 4. Deployment steps (checklist)

| Step | Action |
|------|--------|
| 1 | Provision a server (VM or bare metal) with a supported Linux OS. |
| 2 | Install Docker and Docker Compose (see 1.2). |
| 3 | Configure firewall for the app port (see 1.3). |
| 4 | Clone or upload the FlowGantt source to the server. |
| 5 | `cd` into the project directory. |
| 6 | Run `docker compose build --no-cache`. |
| 7 | Run `docker compose up -d`. |
| 8 | Verify with `docker compose ps` and `curl http://localhost:8080`. |
| 9 | For **production**: use `docker-compose.prod.yml` and configure Nginx + HTTPS (Section 6). |

---

## 5. Useful commands

```bash
# View logs
docker compose logs -f flow-gantt

# Stop
docker compose down

# Rebuild and restart after code changes
docker compose build --no-cache && docker compose up -d

# Restart only (no rebuild)
docker compose restart
```

---

## 6. Production: HTTPS on port 80 and 443

To serve the app over **HTTPS** on **port 80** (and 443), use **production mode** (override compose file) and a reverse proxy (Nginx) on the host with a free SSL certificate (Let's Encrypt). The app then listens only on `127.0.0.1:8080` and is not exposed directly.

### Prerequisites

- A **domain name** pointing to your server’s public IP (e.g. `app.example.com`).
- Ports **80** and **443** open on the firewall.

### Step 1 — Run in production mode (bind to localhost)

Use the production override so the app is only reachable via Nginx:

```bash
docker compose down
docker compose -f docker-compose.prod.yml up -d
```

### Step 2 — Install Nginx and Certbot on the host

```bash
sudo apt update
sudo apt install -y nginx certbot python3-certbot-nginx
```

### Step 3 — Create Nginx config (replace your domain)

Use **demo.ganttflow.io** and **demo.ganttflow.app** (both in the example); or **ganttflow.io** (edit the example if needed).

```bash
sudo cp nginx-https.conf.example /etc/nginx/sites-available/flow-gantt
# If using ganttflow.io instead of demo.ganttflow.io, replace in the file:
# sudo sed -i 's/demo.ganttflow.io/ganttflow.io/g' /etc/nginx/sites-available/flow-gantt
sudo ln -s /etc/nginx/sites-available/flow-gantt /etc/nginx/sites-enabled/
```

Remove the default site if it conflicts:

```bash
sudo rm -f /etc/nginx/sites-enabled/default
```

### Step 4 — Get SSL certificate (Let's Encrypt)

Certbot will configure SSL and HTTP→HTTPS redirect:

```bash
sudo certbot certonly --webroot -w /var/www/certbot -d demo.ganttflow.io -d demo.ganttflow.app
# (Use bootstrap config first; see nginx-https-bootstrap.conf.example.)
```

Follow the prompts (email, agree to terms). Certbot will add/update the Nginx config for SSL.

### Step 5 — Test and reload Nginx

```bash
sudo nginx -t
sudo systemctl reload nginx
```

### Step 6 — Open firewall for 80 and 443

```bash
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw reload
```

### Result

- **http://demo.ganttflow.io** and **http://demo.ganttflow.app** → redirect to HTTPS
- **https://demo.ganttflow.io** and **https://demo.ganttflow.app** → serve FlowGantt (port 80/443, HTTPS)

### Verify production (on the server and from your machine)

**On the server (SSH in):**

```bash
# 1. App container is running and bound to localhost:8080
docker ps
# Expect: flow-gantt ... 127.0.0.1:8080->80/tcp

# 2. App responds on localhost
curl -s -o /dev/null -w "%{http_code}" http://127.0.0.1:8080
# Expect: 200

# 3. Nginx is running
sudo systemctl status nginx
# Expect: active (running)

# 4. Nginx config is valid
sudo nginx -t
# Expect: syntax is ok ... test is successful

# 5. SSL certificate is present (use demo.ganttflow.io or ganttflow.io)
sudo ls -la /etc/letsencrypt/live/demo.ganttflow.io/
# Expect: fullchain.pem, privkey.pem
```

**From your machine:**

```bash
# 1. HTTP redirects to HTTPS
curl -sI http://demo.ganttflow.io | head -5
# Expect: Location: https://demo.ganttflow.io/ and 301 or 302

# 2. HTTPS returns 200 and the app
curl -sI https://demo.ganttflow.io | head -5
# Expect: HTTP/2 200 (or HTTP/1.1 200)

# 3. SSL certificate is valid (optional)
curl -sI https://demo.ganttflow.io 2>&1 | grep -i "subject:\|issuer:"
# Or: openssl s_client -connect demo.ganttflow.io:443 -servername demo.ganttflow.io </dev/null 2>/dev/null | openssl x509 -noout -dates -subject -issuer
```

**In the browser:** Open `https://demo.ganttflow.io` or `https://demo.ganttflow.app` — you should see FlowGantt with a valid (green lock) certificate.

### Adding another domain

When you want to serve the same app on an additional domain (e.g. `www.ganttflow.io` or another subdomain), do the following **on the server**. Replace `NEW_DOMAIN` with the new hostname (e.g. `www.ganttflow.io`).

**1. DNS**  
Add an A record for `NEW_DOMAIN` pointing to the server’s public IP.

**2. Include the new domain in the certificate**  
List all domains (existing + new). Use `--expand` to add the new name to the current cert:

```bash
sudo certbot certonly --webroot -w /var/www/certbot \
  -d demo.ganttflow.io -d demo.ganttflow.app -d NEW_DOMAIN --expand
```

If you have more than three domains, add more `-d` options. Cert files stay under the first name (e.g. `/etc/letsencrypt/live/demo.ganttflow.io/`).

**3. Update Nginx `server_name`**  
Edit the site config and add the new domain to **both** `server_name` lines (port 80 and 443):

```bash
sudo nano /etc/nginx/sites-available/flow-gantt
```

Change:
- `server_name demo.ganttflow.io demo.ganttflow.app;`  
to:
- `server_name demo.ganttflow.io demo.ganttflow.app NEW_DOMAIN;`  
in **both** server blocks. Save and exit.

**4. Test and reload Nginx**

```bash
sudo nginx -t && sudo systemctl reload nginx
```

**5. Update the repo (optional)**  
So future deploys and other servers get the new domain by default, update in the project:

- `nginx-https.conf.example`: add the new domain to both `server_name` lines.
- `nginx-https-bootstrap.conf.example`: add it to `server_name` and to the certbot command in the comments (e.g. `-d demo.ganttflow.io -d demo.ganttflow.app -d NEW_DOMAIN`).

Then commit and push. New servers or “copy example to server” flows will include the new domain.

### Optional: HTTP-only (port 80, no HTTPS)

If you only want port 80 and no SSL, use a simple proxy config:

```nginx
server {
    listen 80;
    server_name demo.ganttflow.io demo.ganttflow.app;
    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Save as `/etc/nginx/sites-available/flow-gantt`, enable the site, run `sudo nginx -t && sudo systemctl reload nginx`, and open the firewall for port 80.

### Two apps on the same server (demo + app)

You can run both the **demo** app (this FlowGantt) and another **app** on the same server by using different domains and ports:

| App   | Domains                      | Backend port (localhost) | Nginx config file              |
|-------|------------------------------|---------------------------|---------------------------------|
| Demo  | demo.ganttflow.io, demo.ganttflow.app | 8080                      | `flow-gantt` (this repo’s examples) |
| App   | app.ganttflow.io, app.ganttflow.app   | 8081                      | `flow-gantt-app` (see below)   |

**What you need:**

1. **Demo (current)**  
   - This FlowGantt runs in production mode: `docker compose -f docker-compose.prod.yml up -d` → bound to `127.0.0.1:8080`.  
   - Nginx site: `flow-gantt` (from `nginx-https.conf.example` / `nginx-https-bootstrap.conf.example`) with `server_name demo.ganttflow.io demo.ganttflow.app` and `proxy_pass http://127.0.0.1:8080`.  
   - Cert: `demo.ganttflow.io` (covers demo.ganttflow.io + demo.ganttflow.app).

2. **Other app**  
   - The other application must listen on **127.0.0.1:8081** (e.g. its own Docker with `ports: - "127.0.0.1:8081:80"` or equivalent).  
   - Nginx site: **flow-gantt-app** (separate file so both can be enabled).  
   - Cert: **app.ganttflow.io** (must include app.ganttflow.io and app.ganttflow.app).

**Steps for the “app” (other application):**

1. **DNS**  
   Ensure **app.ganttflow.io** and **app.ganttflow.app** have A records pointing to this server.

2. **Run the other app** so it listens on `127.0.0.1:8081` (e.g. different `docker-compose` with port 8081, or another process on 8081).

3. **Get certificate for app domains** (if not already done).  
   Use the bootstrap so Nginx can start without the 443 block:
   ```bash
   sudo cp nginx-https-app-bootstrap.conf.example /etc/nginx/sites-available/flow-gantt-app
   sudo ln -sf /etc/nginx/sites-available/flow-gantt-app /etc/nginx/sites-enabled/flow-gantt-app
   sudo nginx -t && sudo systemctl reload nginx
   sudo certbot certonly --webroot -w /var/www/certbot -d app.ganttflow.io -d app.ganttflow.app
   ```
   If you already have a cert for **app.ganttflow.io** only, add the second domain:
   ```bash
   sudo certbot certonly --webroot -w /var/www/certbot -d app.ganttflow.io -d app.ganttflow.app --expand
   ```

4. **Switch to full HTTPS for app:**
   ```bash
   sudo cp nginx-https-app.conf.example /etc/nginx/sites-available/flow-gantt-app
   sudo nginx -t && sudo systemctl reload nginx
   ```

5. **Keep demo config as-is**  
   Do not change `flow-gantt`; it already serves demo.ganttflow.io and demo.ganttflow.app on port 8080.

**Summary:**  
- **demo.ganttflow.io** / **demo.ganttflow.app** → Nginx `flow-gantt` → `127.0.0.1:8080` (this app).  
- **app.ganttflow.io** / **app.ganttflow.app** → Nginx `flow-gantt-app` → `127.0.0.1:8081` (other app).  
Both Nginx configs can be enabled at the same time; Nginx chooses by `server_name`.

---

## 7. Configuration

- **Dev vs production:** Default `docker compose up -d` (dev) exposes port 8080. For production HTTPS, use `docker-compose.prod.yml` (Section 2 and 6).
- **App:** FlowGantt is a static front-end; all config is in the built assets. For environment-specific config you would need to adopt build-time env vars (e.g. Vite `import.meta.env`) and rebuild the image.

---

## 8. Troubleshooting

| Issue | Check |
|-------|--------|
| **Address already in use** (port 8080) | Stop the current stack first: `docker compose down` (or `docker compose -f docker-compose.prod.yml down` if you were in production). Then start with the desired mode (Section 2). For production use only `-f docker-compose.prod.yml`, not both compose files. |
| **429 Too Many Requests** (rate limit) | See section 8.1 below. |
| Container exits | `docker compose logs flow-gantt` and `docker compose ps -a`. |
| 502 / connection refused | Container might not be running; ensure port mapping matches (e.g. 8080:80). |
| Blank page | Confirm build completed and `dist` is served; check browser console and nginx logs. |
| Build fails | Ensure `package.json`/`package-lock.json` and all source files are present; run `docker compose build --no-cache` and read build output. |

### 8.1 Docker Hub rate limit (429 Too Many Requests)

The Dockerfile uses **mirror.gcr.io** (Google’s mirror of Docker Hub) to reduce the chance of hitting Docker Hub’s unauthenticated rate limit. If you still see `429 Too Many Requests`:

**Option A — Use Docker Hub with login (recommended):**

1. Create a free account at [hub.docker.com](https://hub.docker.com).
2. Log in: `docker login` (use your Docker ID and password).
3. Rebuild: `docker compose build --no-cache`.

To use Docker Hub explicitly instead of the mirror, in the Dockerfile replace:
- `mirror.gcr.io/library/node:20-alpine` → `node:20-alpine`
- `mirror.gcr.io/library/nginx:alpine` → `nginx:alpine`
and run `docker login` before building.

**Option B — Keep using the mirror:**  
If the build fails on `mirror.gcr.io` (e.g. network or region), try Option A with `docker login` and the original `node:20-alpine` / `nginx:alpine` images.

---

## 9. Summary

- **Dockerfile:** Multi-stage (Node build → Nginx serve).
- **Dev mode:** `docker compose up -d` → app on `http://<server>:8080`.
- **Production mode:** `docker compose -f docker-compose.prod.yml up -d` + Nginx + Certbot (Section 6) → app on `https://demo.ganttflow.io` or `https://demo.ganttflow.app` (ports 80/443).
- **Two apps on one server:** Demo (this app) on 8080 → demo.*; other app on 8081 → app.ganttflow.io / app.ganttflow.app. Use `nginx-https-app.conf.example` and `nginx-https-app-bootstrap.conf.example` for the app; see Section 6 “Two apps on the same server”.
- **Server:** Install Docker + Compose, open firewall, clone/upload app, build and run with the compose file(s) for the mode you want.
