# Kế hoạch công việc CI/CD cho dự án Expense Tracker

Mục tiêu: Thiết lập pipeline CI để kiểm tra mã (lint, test, build) trên mỗi push/PR; sau đó thêm CD để deploy frontend và backend vào môi trường mong muốn.

1. Chuẩn bị môi trường & tổ chức kho
- [ ] Kiểm tra cấu trúc mono-repo (frontend/, backend/) và đảm bảo script `lint`, `test`, `build` có trong mỗi package.json.
- [ ] Thêm `.github/workflows/ci.yml` (CI cơ bản) — đã tạo, cần tinh chỉnh.
- [ ] Thêm file `task.md` (danh sách công việc CI/CD).

2. CI cơ bản (móc vào push/PR)
- [ ] Job: checkout, setup node, install deps (npm ci) cho `frontend` và `backend`.
- [ ] Job: lint
  - Frontend: `npm run lint` (ESLint). Thiết lập config nếu chưa có.
  - Backend: nếu muốn thêm ESLint, thêm cấu hình và script `lint`.
- [ ] Job: unit test
  - Frontend: thêm test runner (ví dụ Jest + React Testing Library) nếu cần.
  - Backend: thêm framework test (mocha/jest) nếu cần.
- [ ] Job: build
  - Frontend: `npm run build` (Vite) — tạo artifact build static.
  - Backend: (nếu cần) build bước đóng gói / tạo Docker image (tùy chiến lược).
- [ ] Thiết lập chiến lược pipelines: fail-fast, cache npm, upload artifacts (build output) nếu cần.

3. Tối ưu CI (nâng cao)
- [ ] Thêm cache npm/yarn (`actions/cache`) để giảm thời gian CI.
- [ ] Thêm matrix test (nhiều phiên bản node, nhiều OS nếu cần).
- [ ] Tách job: lint (fast) trước, sau đó test/build (nặng).
- [ ] Thiết lập job phụ thuộc: ví dụ build chạy khi lint & test pass.

4. Bảo mật & secrets
- [ ] Lưu credentials/secret trong GitHub Secrets (e.g., DOCKERHUB_USERNAME, AZURE_CRED, SSH_PRIVATE_KEY).
- [ ] Không ghi trực tiếp secrets trong workflow.
- [ ] Thêm bước kiểm tra dependency vulnerabilities (npm audit hoặc Snyk/Dependabot).

5. Containerization (nếu deploy container)
- [ ] Thêm Dockerfile cho `backend` (Node app) và cho `frontend` (static server hoặc nginx).
- [ ] Tạo workflow để build & push image lên registry (Docker Hub / ACR / ECR).
- [ ] Thêm tag theo commit SHA / semver.

6. CD (deploy) — chọn chiến lược
Chọn một hoặc nhiều mục tiêu: VPS (SSH), Docker registry + k8s/Container Apps, Azure App Service, GitHub Pages (frontend)
- A. Deploy frontend tĩnh → GitHub Pages / Netlify / Azure Static Web Apps
  - [ ] Tạo job build frontend, publish artifact, deploy action (github-pages, netlify/action, azure/static-web-apps-deploy).
- B. Deploy backend → VPS via SSH
  - [ ] Thêm action để SSH tới server, pull image/release, restart service (systemd / pm2 / docker-compose).
  - [ ] Cài đặt rollback script.
- C. Deploy bằng containers (preferred)
  - [ ] Push image vào container registry.
  - [ ] Triển khai lên k8s / Azure Container Apps / Docker Compose trên server.
  - [ ] Thêm healthchecks & readiness probes.

7. Môi trường (environments)
- [ ] Tạo `staging` và `production` environments trong GitHub.
- [ ] Yêu cầu manual approvals trước deploy production (Protection rules).
- [ ] Sử dụng different secrets per environment.

8. Tests & QA pipeline
- [ ] Thêm integration tests / smoke tests (có thể chạy trên staging sau deploy).
- [ ] Thêm e2e tests (Cypress) trên PR hoặc nightly build.
- [ ] Test dữ liệu: seed DB cho staging, rollback/cleanup.

9. Observability & Rollback
- [ ] Kết nối logs (Log streaming / Application Insights / ELK).
- [ ] Thiết lập healthcheck endpoints (đã có `/api/health`).
- [ ] Tạo rollback steps / re-deploy previous artifact.

10. Notifications & badges
- [ ] Thêm thông báo (Slack, Teams, Email) cho pipeline failures/success.
- [ ] Thêm build status badge vào README.

11. Documentation & Runbooks
- [ ] Viết README CI/CD: cách pipeline hoạt động, cách thêm secrets, cách debug failures.
- [ ] Tạo runbook: cách rollback, cách khởi động lại service thủ công.

12. Governance & Policies
- [ ] Branch protection: enforce PR review, require CI green before merge.
- [ ] Dependabot auto-updates cho dependencies.
- [ ] Quy định release (semantic versioning / changelog).

13. Maintenance & Cost
- [ ] Thiết lập cron job cho nightly builds (optional).
- [ ] Theo dõi chi phí (runner minutes, cloud resources).

---

Tài liệu tham khảo nhanh (GitHub Actions)
- File workflow mẫu đã tạo: `.github/workflows/ci.yml`
- Thêm secrets: `Settings -> Secrets and variables -> Actions`

Bước tiếp theo tôi sẽ làm (hãy chọn):
- 1) Chạy kiểm tra cục bộ cho frontend (`npm ci` + `npm run lint` + `npm run build`).
- 2) Thêm Dockerfile cho `backend` và `frontend` (nếu chọn containerization).
- 3) Tạo workflow deploy cho frontend (GitHub Pages / Netlify / Azure Static Web Apps).
- 4) Tạo workflow deploy backend via Docker (build & push image).

Bạn chọn số (1/2/3/4) hoặc mô tả môi trường deploy bạn muốn (VPS, Azure, Docker, GitHub Pages...).