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

## 2. Deploy with Docker Compose

### 2.1 Get the application on the server

**Option A — Git (recommended):**

```bash
cd /opt  # or your preferred directory
sudo git clone <your-repo-url> flow-gantt
cd flow-gantt
```

**Option B — Upload:**

- Zip the project (excluding `node_modules` and `dist`), upload to the server, then unzip and `cd` into the project directory.

### 2.2 Build and run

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

## 3. Deployment steps (checklist)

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
| 9 | (Optional) Configure a reverse proxy and HTTPS. |

---

## 4. Useful commands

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

## 5. Configuration

- **Host port:** In `docker-compose.yml`, change `"8080:80"` to `"<host-port>:80"` to expose the app on a different port.
- **App:** FlowGantt is a static front-end; all config is in the built assets. For environment-specific config you would need to adopt build-time env vars (e.g. Vite `import.meta.env`) and rebuild the image.

---

## 6. Troubleshooting

| Issue | Check |
|-------|--------|
| **429 Too Many Requests** (rate limit) | See section 6.1 below. |
| Container exits | `docker compose logs flow-gantt` and `docker compose ps -a`. |
| 502 / connection refused | Container might not be running; ensure port mapping matches (e.g. 8080:80). |
| Blank page | Confirm build completed and `dist` is served; check browser console and nginx logs. |
| Build fails | Ensure `package.json`/`package-lock.json` and all source files are present; run `docker compose build --no-cache` and read build output. |

### 6.1 Docker Hub rate limit (429 Too Many Requests)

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

## 7. Summary

- **Dockerfile:** Multi-stage (Node build → Nginx serve).
- **docker-compose.yml:** Builds and runs one service, exposes port 8080.
- **Server:** Install Docker + Compose, open firewall, clone/upload app, then `docker compose build` and `docker compose up -d`.
- **URL:** `http://<server-ip>:8080` (or your chosen host port).
