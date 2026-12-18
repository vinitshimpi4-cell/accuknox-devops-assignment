# AccuKnox DevOps Trainee Assignment

**Author:** Vinit Shimpi — #buildwithvinit
**LinkedIn:** https://www.linkedin.com/in/vinit-shimpi-7a432b436/
**GitHub:** https://github.com/vinitshimpi4-cell

A complete DevOps assignment demonstrating Dockerisation, CI/CD, Kubernetes
deployment, and automation scripting with best practices and documentation.

**🌐 Live demo (static preview):** https://vinitshimpi4-cell.github.io/accuknox-devops-assignment/

> The GitHub Pages link above is a static preview of the app dashboard
> (`index.html` at the repository root). GitHub Pages cannot run the Node.js
> server, so live endpoints (`/health`, `/info`) work only when the full app
> runs via Docker or Kubernetes — see the steps below.

---

## Project Overview

| Part | What it demonstrates |
|---|---|
| Problem 1 | Sample Node.js web app, multi-stage Dockerfile, GitHub Actions CI/CD (test → build → push to GHCR → deploy), Kubernetes Deployment/Service/Ingress with probes, resources and rolling updates |
| Problem 2 | Four automation scripts: system health monitoring, backup automation, NGINX log analysis, application health checking |

## Architecture

```
Developer push to GitHub (main)
        |
        v
GitHub Actions CI/CD (.github/workflows/ci-cd.yml)
  1. Test        -> npm test + script syntax checks
  2. Build/Push  -> Docker multi-stage build -> ghcr.io/<owner>/accuknox-devops-app
  3. Deploy      -> kubectl apply k8s/ -> rollout status (rolling update)
        |
        v
Kubernetes (namespace: accuknox-assignment)
  Ingress (accuknox.local) -> Service (80) -> Deployment (2 replicas)
                                                    |
                                              Pods: Node.js app :3000
                                              /  /health  /info
                                              liveness + readiness probes
```

## Repository Structure

```
.
├── index.html             # Static dashboard preview for GitHub Pages
├── app/
│   ├── server.js          # Sample web app (zero dependencies)
│   ├── test.js            # Automated tests run in CI
│   └── package.json
├── Dockerfile             # Multi-stage, non-root, healthcheck
├── .dockerignore
├── .github/workflows/
│   └── ci-cd.yml          # GitHub Actions pipeline
├── Jenkinsfile            # Optional bonus: same pipeline in Jenkins
├── k8s/
│   ├── namespace.yaml
│   ├── configmap.yaml
│   ├── deployment.yaml    # 2 replicas, rolling update, probes, resources
│   ├── service.yaml
│   └── ingress.yaml
├── scripts/
│   ├── system_health_monitor.py
│   ├── backup_automation.sh
│   ├── log_analyzer.py
│   └── app_health_checker.py
├── sample-data/
│   ├── nginx-access.log
│   └── backup-source/
└── docs/
    └── sample-outputs.txt # Real test outputs from local runs
```

---

## Problem 1: Docker, CI/CD and Kubernetes

### Run the app locally (without Docker)

```bash
cd app
npm test        # automated tests
npm start       # http://localhost:3000  (/ , /health, /info)
```

### Build and run with Docker

```bash
docker build -t accuknox-devops-app:latest .
docker run -d --name accuknox-app -p 3000:3000 accuknox-devops-app:latest
curl http://localhost:3000/health
docker logs accuknox-app
docker stop accuknox-app && docker rm accuknox-app
```

Dockerfile best practices used: multi-stage build (small runtime image),
`node:20-alpine` base, non-root `node` user, tests run during build,
`HEALTHCHECK` on `/health`, `.dockerignore` keeps the context clean.

### CI/CD pipeline (GitHub Actions)

`.github/workflows/ci-cd.yml` runs on every push/PR to `main`:

1. **Test** — `npm test`, Python/Bash syntax checks for the scripts.
2. **Build and push** — builds the Docker image and pushes it to GitHub
   Container Registry (`ghcr.io/<owner>/accuknox-devops-app:latest` and a
   commit-SHA tag) using the built-in `GITHUB_TOKEN`. No extra secrets needed.
3. **Deploy** — validates all Kubernetes YAML, and if a `KUBE_CONFIG`
   repository secret (base64 kubeconfig) is configured, applies the
   manifests and waits for `kubectl rollout status`. Without the secret it
   safely skips live deployment, so the pipeline stays green for reviewers.

An equivalent `Jenkinsfile` is included as a bonus (Checkout → Test →
Build → Push to Docker Hub with `dockerhub-creds` → Deploy to Kubernetes).

### Deploy to Kubernetes (local Kind / Minikube)

```bash
# Option A: Kind
kind create cluster --name accuknox
docker build -t accuknox-devops-app:latest .
kind load docker-image accuknox-devops-app:latest --name accuknox
# In k8s/deployment.yaml set image: accuknox-devops-app:latest

# Option B: Minikube
minikube start
eval $(minikube docker-env)
docker build -t accuknox-devops-app:latest .
# In k8s/deployment.yaml set image: accuknox-devops-app:latest

# Apply manifests (either option)
kubectl apply -f k8s/namespace.yaml
kubectl apply -f k8s/configmap.yaml
kubectl apply -f k8s/deployment.yaml
kubectl apply -f k8s/service.yaml
kubectl apply -f k8s/ingress.yaml

# Verify
kubectl -n accuknox-assignment get pods,svc,ingress
kubectl -n accuknox-assignment rollout status deployment/accuknox-devops-app
kubectl -n accuknox-assignment port-forward svc/accuknox-devops-service 8080:80
curl http://localhost:8080/health
```

For a cloud cluster (EKS/GKE/AKS), keep the GHCR image in
`deployment.yaml` (replace `OWNER` with the GitHub username) and apply the
same manifests. Ingress host `accuknox.local` can be mapped in `/etc/hosts`
to the ingress controller IP for local testing.

### Deployment strategy: Rolling Update

The Deployment uses `strategy: RollingUpdate` with `maxSurge: 1` and
`maxUnavailable: 0`, so new pods start and pass readiness probes before old
pods terminate — zero-downtime releases. Rollback is one command:
`kubectl -n accuknox-assignment rollout undo deployment/accuknox-devops-app`.
Blue-green/canary would be the next step for higher-risk releases, using a
second Deployment/Service pair or an ingress traffic-weight annotation.

---

## Problem 2: Automation Scripts

All scripts are executable and tested. Real outputs: `docs/sample-outputs.txt`.

### 1. System Health Monitor

```bash
python3 scripts/system_health_monitor.py
python3 scripts/system_health_monitor.py --cpu-threshold 80 --mem-threshold 85 --disk-threshold 90 --log-file health.log
```
Checks CPU, memory, disk and running process count (reads `/proc`, no
external dependencies). Prints ALERT lines and appends the report to a log
file when a threshold is exceeded. Exit code 1 when alerts fire.

### 2. Automated Backup

```bash
./scripts/backup_automation.sh sample-data/backup-source ./backups
```
Creates a timestamped `.tar.gz`, verifies it with `tar -tzf`, logs
SUCCESS/FAILURE with size to `backup.log`, and exits non-zero on failure.
Destination can be a mounted remote/cloud folder for off-server backups.

### 3. Log File Analyzer

```bash
python3 scripts/log_analyzer.py sample-data/nginx-access.log
python3 scripts/log_analyzer.py /var/log/nginx/access.log --top 10
```
Reports total requests, 404 count, status-code breakdown, most requested
pages and top IP addresses for NGINX/Apache combined-format logs.

### 4. Application Health Checker

```bash
python3 scripts/app_health_checker.py http://localhost:3000/health
python3 scripts/app_health_checker.py https://example.com --retries 3 --timeout 5
```
Reports UP/DOWN with HTTP status and response time, retries before declaring
DOWN, exit code 0 = UP / 1 = DOWN for cron and CI use.

---

## Sample Outputs

See [`docs/sample-outputs.txt`](docs/sample-outputs.txt) for real local runs:
app tests (5 PASS), health monitor report with alert demo, backup SUCCESS
with verified archive, log analyzer report (10 requests, 3× 404), and health
checker UP (HTTP 200) then DOWN (connection refused) after stopping the app.

## Notes for Evaluators

- App has zero npm dependencies, so CI builds are fast and reproducible.
- Kubernetes manifests were YAML-validated locally; live deploy needs a
  cluster (Kind/Minikube steps above) or the `KUBE_CONFIG` secret in CI.
- Secrets are never committed: GHCR uses `GITHUB_TOKEN`, Jenkins uses a
  named credential, Kubernetes config comes from repository secrets.

---

**Vinit Shimpi** · #buildwithvinit ·
[LinkedIn](https://www.linkedin.com/in/vinit-shimpi-7a432b436/) ·
[GitHub](https://github.com/vinitshimpi4-cell)
