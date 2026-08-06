# MegaMart CI/CD

## Target flow

```text
Developer
   │  push / PR
   ▼
GitHub (test + build)
   │
   ├─ branch develop ──────────────► Stage EC2  (auto)
   │
   └─ branch main ─────────────────► Stage EC2  (auto)
                                        │
                                   UAT on Stage
                                        │
                              Approve on GitHub
                              (Environment: production)
                                        │
                                        ▼
                                   Prod EC2
```

| Event | Staging | Production |
|-------|---------|------------|
| Push `develop` | Auto | No |
| Push `main` | Auto | After **environment approval** |
| Actions → Deploy (manual) | Optional | Optional (still needs approval) |
| Pull request | CI only | No |

## One-time GitHub setup

### 1. Create Environments

Repo → **Settings → Environments**

1. **`staging`**
   - No required reviewers (auto deploy)
2. **`production`**
   - **Required reviewers**: add yourself / UAT owner  
   - This is the “UAT confirmation → approve on GitHub” gate

### 2. Environment secrets (set on each environment)

| Secret | Example | Purpose |
|--------|---------|---------|
| `SSH_PRIVATE_KEY` | PEM private key | Deploy user SSH key |
| `SSH_HOST` | `13.x.x.x` or hostname | Stage or prod EC2 |
| `SSH_USER` | `ubuntu` | SSH user |
| `DEPLOY_PATH` | `/opt/megamart` | App root on server |
| `HEALTHCHECK_URL` | `https://stage.example.com/api/health` | Post-deploy check |

### 3. Environment variables (optional)

| Variable | Staging example | Production example |
|----------|-----------------|--------------------|
| `APP_URL` | `https://stage.example.com` | `https://app.example.com` |
| `PM2_APP_NAME` | `megamart-api-stage` | `megamart-api` |
| `STAGING_VITE_API_BASE_URL` | `/api` | — |
| `VITE_API_BASE_URL` | — | `/api` |

> Server `.env` files (`DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGINS`, …) stay **on the machines only**. CI never writes them.

### 4. Server prep (stage + prod)

On each EC2 host:

```bash
sudo mkdir -p /opt/megamart
sudo chown $USER:$USER /opt/megamart
# place apps/api/.env with stage or prod values (never commit)
# install Node 20, PM2, ensure Postgres reachable
# configure Nginx to serve apps/web and proxy /api → :3000
```

Add the GitHub Actions deploy public key to `~/.ssh/authorized_keys`.

## Day-to-day usage

1. Develop on a feature branch → open PR → **CI** runs tests/build.
2. Merge to **`develop`** → auto deploy **Stage**.
3. Run UAT on Stage.
4. Merge `develop` → **`main`** (or push to `main`) → Stage updates again, then workflow **waits**.
5. In the Actions run, open **Review deployments** → **Approve** production.
6. Prod deploys; health check must pass.

Manual promote: **Actions → Deploy → Run workflow** → enable production.

## Workflows

| File | Role |
|------|------|
| [`.github/workflows/ci.yml`](../.github/workflows/ci.yml) | PR / develop verification |
| [`.github/workflows/deploy.yml`](../.github/workflows/deploy.yml) | Stage + approved Prod |
| [`scripts/remote-deploy.sh`](../scripts/remote-deploy.sh) | On-server migrate + PM2 |
| [`scripts/prepare-deploy-package.sh`](../scripts/prepare-deploy-package.sh) | Pack CI artifacts |

## Security notes

- Use separate Stage/Prod hosts, DB, and JWT secrets.
- Prefer deploy key limited to deploy user; disable password SSH.
- Production environment protection rules = change control for go-live.
- Health URL should be HTTPS in real environments.
