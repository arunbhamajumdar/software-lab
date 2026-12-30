window.ROYAL_BLUEPRINTS_B = [
  // ==================== CI/CD & DEPLOY (3 BLUEPRINTS) ====================
  {
    id: "cicd_k8s_gitops",
    disc: "CI/CD & Deploy",
    title: "Kubernetes GitOps & SLSA Supply-Chain Delivery",
    brief: "Build a tamper-evident software supply chain using hermetic CI, SBOM/Cosign attestation, pull-based GitOps reconciliation, admission verification, and auto-rollback.",
    takeaways: [
      "Pull-based GitOps keeps cluster credentials inside the cluster and continuously heals configuration drift.",
      "Signed OCI digests + admission controllers ensure no unsigned or vulnerable image ever schedules on a node.",
      "Automated SLO-based rollback reverses bad rollouts in seconds by reverting the declarative Git SHA."
    ],
    nodes: [
      { role: "CI Builder", plane: "cicd", col: 0, row: 0.5, name: "Hermetic CI & SBOM Runner", tech: "GitHub Actions / Tekton", icon: "cicd", protocol: "Reproducible OCI Build", desc: "Compiles code in ephemeral runners, runs unit tests, generates SPDX SBOMs, and signs build provenance." },
      { role: "Signed Registry", plane: "data", col: 1.1, row: 0.5, name: "Attested OCI Artifact Registry", tech: "GAR / ECR + Cosign / Sigstore", icon: "cicd", protocol: "Immutable Digest + Sig", desc: "Stores immutable SHA-pinned container images alongside cryptographic Cosign signatures and CVE scans." },
      { role: "GitOps Repo", plane: "cicd", col: 0, row: 1.8, name: "Declarative GitOps State Repo", tech: "Git + Kustomize / Helm", icon: "cicd", protocol: "Signed Git Commit SHA", desc: "Single source of truth holding desired Kubernetes manifests, image digests, and environment overlays." },
      { role: "GitOps Ctrl", plane: "cicd", col: 1.1, row: 1.8, name: "Pull-Based GitOps Reconciler", tech: "Argo CD / Flux Controller", icon: "cicd", protocol: "Continuous Drift Sync", desc: "Watches the GitOps repository from inside the cluster and reconciles live Kubernetes resources automatically." },
      { role: "Admission Gate", plane: "security", col: 2.1, row: 1.1, name: "K8s Policy & Signature Admission", tech: "Kyverno / OPA Gatekeeper", icon: "sec", protocol: "Validating Webhook", desc: "Verifies Cosign signatures, non-root security contexts, and resource limits before pods are admitted." },
      { role: "K8s Runtime", plane: "compute", col: 3.1, row: 1.1, name: "Hardened K8s Node Runtime", tech: "EKS / GKE / containerd Rootless", icon: "cloud", protocol: "CRI / Pod Security Restricted", desc: "Executes immutable rootless containers with read-only filesystems, HPA autoscaling, and readiness probes." },
      { role: "Canary Proxy", plane: "edge", col: 3.1, row: 0.1, name: "Progressive Canary Traffic Ctrl", tech: "Argo Rollouts / Envoy", icon: "hub", protocol: "Weighted L7 Split (5->100%)", desc: "Gradually shifts live requests from stable to canary pods while evaluating error rates and tail latency." },
      { role: "SLO Watch", plane: "obs", col: 2.1, row: 2.3, name: "SLO Burn & Rollback Analyzer", tech: "Prometheus / OpenTelemetry", icon: "obs", protocol: "Error-Budget Query", desc: "Measures golden signals (latency, 5xx, saturation) during rollouts and fires abort signals on SLO burn." },
      { role: "Secret Sync", plane: "security", col: 3.1, row: 2.3, name: "External Secrets Operator", tech: "ESO + Vault / Cloud KMS", icon: "sec", protocol: "Short-Lived Secret Mount", desc: "Injects runtime secrets directly from KMS/Vault without ever committing plaintext credentials into Git." },
      { role: "CVE Scanner", plane: "test", col: 2.1, row: 0.1, name: "Continuous Vulnerability Scanner", tech: "Trivy / Grype / Wiz", icon: "test", protocol: "SBOM CVE Policy Gate", desc: "Scans built layers and running SBOMs for critical CVEs and blocks promotion on unpatched threats." }
    ],
    antiPatterns: [
      { name: "SSH Live Prod Hotfix", tech: "kubectl edit / SSH Patch", icon: "spaghetti", desc: "Engineers SSH directly into production nodes or run ad-hoc kubectl edit commands to patch running pods.", risk: "Breaks reproducibility, causes silent configuration drift, and gets wiped out on the next node recycle." },
      { name: "Mutable :latest Image Tag", tech: "image: app:latest", icon: "floppy", desc: "Deploys floating ':latest' container tags without SHA256 digest pinning or signature attestation.", risk: "Makes rollbacks impossible and allows different nodes in the same cluster to run conflicting binaries." },
      { name: "Plaintext Secrets in Git", tech: "Committed .env / K8s Secret", icon: "sticky", desc: "Stores database passwords and API tokens as base64-encoded YAML directly inside the GitOps repository.", risk: "Base64 is not encryption; every clone and CI log permanently leaks production credentials." },
      { name: "Root Privileged Containers", tech: "runAsUser: 0 + hostNetwork", icon: "rotary", desc: "Runs web application containers as root with writable filesystems and privileged host capabilities.", risk: "Turns any application RCE vulnerability into immediate container escape and full node takeover." }
    ],
    edges: [
      { a: 0, b: 1, flow: "Signed Publish", proto: "OCI Digest + Cosign", bi: false, inP: "Immutable image + SBOM + sig", outP: "Pinned SHA256 digest URI", desc: "Hermetic CI publishes cryptographically signed images to OCI Registry" },
      { a: 0, b: 2, flow: "Digest Bump PR", proto: "Signed Git Commit", bi: false, inP: "Updated image SHA256 manifest", outP: "Merged GitOps revision SHA", desc: "CI updates desired image digest in Declarative GitOps Repo" },
      { a: 2, b: 3, flow: "Pull Reconcile", proto: "GitOps Sync Loop", bi: false, inP: "Desired cluster manifests + SHA", outP: "Synced revision & drift status", desc: "GitOps Reconciler pulls desired cluster state from GitOps Repo" },
      { a: 1, b: 3, unless: 4, flow: "Image Verify", proto: "Digest Pull", bi: false, inP: "Signed OCI digest", outP: "Verified image manifest", desc: "GitOps Reconciler references verified OCI image digest" },
      { a: 3, b: 4, flow: "Admission Submit", proto: "K8s API Webhook", bi: true, inP: "PodSpec + pinned image digest", outP: "Admission allow / policy deny", desc: "GitOps Reconciler submits resource updates through Admission Gate" },
      { a: 4, b: 1, flow: "Signature Verify", proto: "Cosign / Sigstore", bi: true, inP: "Image SHA256 attestation check", outP: "Valid signature + CVE pass", desc: "Admission Gate verifies Cosign signature against OCI Registry" },
      { a: 4, b: 5, flow: "Approved Schedule", proto: "Kubelet / CRI", bi: false, inP: "Compliant rootless PodSpec", outP: "Running pod readiness probe", desc: "Admission Gate schedules verified workloads onto K8s Node Runtime" },
      { a: 6, b: 5, flow: "Canary Weighting", proto: "Envoy L7 Split", bi: false, inP: "5% -> 25% -> 100% traffic map", outP: "Canary vs stable telemetry", desc: "Progressive Canary Proxy shifts live traffic across K8s Runtime pods" },
      { a: 5, b: 7, flow: "Golden Signals", proto: "Prometheus / OTLP", bi: false, inP: "Pod p99 latency, 5xx & OOM", outP: "SLO pass / rollback trigger", desc: "K8s Runtime streams rollout metrics to SLO Burn Analyzer" },
      { a: 7, b: 3, flow: "Auto-Rollback", proto: "Revert Sync Command", bi: false, inP: "SLO breach abort signal", outP: "Reverted stable SHA rollout", desc: "SLO Analyzer triggers automated rollback in GitOps Reconciler" },
      { a: 8, b: 5, flow: "Dynamic Secret", proto: "CSI / Short-Lived Mount", bi: false, inP: "Rotated runtime secret volume", outP: "Secret lease renewal ACK", desc: "External Secrets Operator mounts Vault secrets directly into K8s Runtime" },
      { a: 9, b: 1, flow: "CVE Gate", proto: "SBOM Scan Policy", bi: true, inP: "Image layers + SPDX SBOM", outP: "Zero-critical CVE attestation", desc: "Vulnerability Scanner gates container artifacts in OCI Registry" }
    ]
  },
  {
    id: "cicd_canary_multicluster",
    disc: "CI/CD & Deploy",
    title: "Multi-Cluster Progressive Canary Fleet",
    brief: "Orchestrate zero-downtime releases across regional Kubernetes clusters using fleet control planes, blue/green traffic shifting, synthetic smoke probes, and kill switches.",
    takeaways: [
      "Cell-based wave rollouts (canary cell -> 1 region -> global fleet) contain bad releases to a tiny fraction of users.",
      "Feature-flag kill switches decouple code deployment from feature activation for sub-second mitigation.",
      "Synthetic smoke probes verify end-to-end user journeys before promoting waves to the next region."
    ],
    nodes: [
      { role: "Fleet Ctrl", plane: "cicd", col: 0, row: 1, name: "Multi-Cluster Fleet Orchestrator", tech: "Argo ApplicationSet / Karmada", icon: "cicd", protocol: "Wave Rollout Policy", desc: "Coordinates staged release waves across canary, regional, and global Kubernetes clusters." },
      { role: "Canary Cell", plane: "compute", col: 1.2, row: 0.4, name: "Canary Bake Cluster (Wave 0)", tech: "Isolated 1% Traffic Cell", icon: "cloud", protocol: "Isolated Cell Mesh", desc: "First-wave production cell absorbing 1% of live traffic and synthetic probes to catch regressions early." },
      { role: "Prod Fleet", plane: "compute", col: 2.4, row: 0.4, name: "Global Production Cluster Fleet", tech: "Multi-Region K8s Cells", icon: "cloud", protocol: "Rolling Wave Promotion", desc: "Full-scale regional cluster cells promoted sequentially only after Wave 0 bake criteria pass." },
      { role: "Global Traffic", plane: "edge", col: 1.8, row: 1.7, name: "Global L7 Traffic Director", tech: "Envoy Gateway / Istio Ingress", icon: "hub", protocol: "Weighted Canary Routing", desc: "Dynamically drains or shifts user traffic between canary cells and stable fleet clusters." },
      { role: "Smoke Probes", plane: "test", col: 1.2, row: 2.5, name: "Synthetic Golden-Path Prober", tech: "Playwright / k6 Synthetics", icon: "test", protocol: "Continuous E2E Probe", desc: "Runs deterministic login, search, and checkout probes against canary cells every 30 seconds." },
      { role: "Feature Flags", plane: "arch", col: 3.2, row: 1.2, name: "Dynamic Feature Flag Service", tech: "LaunchDarkly / OpenFeature", icon: "arch", protocol: "Streaming Flag Rules", desc: "Enables instant percentage targeting and sub-second kill switches without redeploying binaries." },
      { role: "Bake Gate", plane: "obs", col: 2.4, row: 2.5, name: "Automated Canary Analysis (ACA)", tech: "Kayenta / Mann-Whitney U", icon: "obs", protocol: "Statistical Metric Diff", desc: "Statistically compares canary vs baseline latency, CPU, and error distributions before promotion." },
      { role: "Artifact Mirror", plane: "data", col: 0.1, row: 0.1, name: "Geo-Replicated Registry Mirror", tech: "Regional OCI Pull-Through", icon: "cicd", protocol: "Local Region Digest Pull", desc: "Replicates signed container images regionally so cluster rollouts never stall on cross-ocean pulls." },
      { role: "Drain Controller", plane: "cicd", col: 3.2, row: 2.3, name: "Graceful Connection Drainer", tech: "PodDisruptionBudget + PreStop", icon: "cicd", protocol: "SIGKILL-Safe Drain", desc: "Ensures in-flight HTTP/gRPC requests finish cleanly before old pods or clusters terminate." },
      { role: "Incident Hook", plane: "obs", col: 0.1, row: 2.2, name: "ChatOps & Incident Notifier", tech: "PagerDuty / Release Audit", icon: "obs", protocol: "Signed Wave Webhook", desc: "Posts real-time wave promotions, bake metrics, and automated abort reasons to engineering channels." }
    ],
    antiPatterns: [
      { name: "Global Simultaneous Push", tech: "Deploy All Regions at Once", icon: "spaghetti", desc: "Pushes a new binary simultaneously to every production region worldwide with zero bake window.", risk: "A single config bug or null-pointer crash causes an instant 100% global outage." },
      { name: "Hard-Kill Without Drain", tech: "Immediate SIGKILL Replace", icon: "rotary", desc: "Terminates running pods immediately without removing them from load balancer pools or waiting for in-flight requests.", risk: "Drops live customer checkouts with 502 Bad Gateway errors on every single deployment." },
      { name: "Single-Region Image Pull", tech: "Cross-Ocean Registry Fetch", icon: "tape", desc: "Pulls 2GB container images across continents from one central registry during regional autoscaling spikes.", risk: "Throttles scaling during traffic surges and makes all regions fail if the central registry hiccups." },
      { name: "Manual Eye-Balling Dashboards", tech: "Looks-Good-To-Me Promotion", icon: "sticky", desc: "Relies on engineers glancing at a chart for two minutes instead of statistical canary analysis and synthetics.", risk: "Misses subtle p99 regressions and memory leaks until full global rollout." }
    ],
    edges: [
      { a: 0, b: 1, flow: "Wave 0 Deploy", proto: "Canary Manifest Sync", bi: false, inP: "Release candidate SHA + config", outP: "Wave 0 pod readiness", desc: "Fleet Orchestrator deploys Wave 0 first to isolated Canary Cell" },
      { a: 0, b: 2, flow: "Staged Promotion", proto: "Regional Wave Sync", bi: false, inP: "Bake-verified release manifest", outP: "Regional rollout progress", desc: "Fleet Orchestrator promotes verified releases across Global Prod Fleet" },
      { a: 3, b: 1, flow: "1% Canary Split", proto: "Weighted L7 Route", bi: true, inP: "1% live traffic slice", outP: "Canary response & latency", desc: "Global Traffic Director routes controlled canary slice to Canary Cell" },
      { a: 3, b: 2, flow: "99% Stable Traffic", proto: "Weighted L7 Route", bi: true, inP: "Primary production requests", outP: "Stable fleet responses", desc: "Global Traffic Director serves baseline traffic via Global Prod Fleet" },
      { a: 4, b: 1, flow: "Synthetic Smoke", proto: "E2E Golden Journey", bi: true, inP: "Deterministic checkout probe", outP: "Pass/fail assertion + trace", desc: "Synthetic Prober verifies critical user flows against Canary Cell" },
      { a: 5, b: 2, flow: "Kill-Switch Stream", proto: "OpenFeature SSE", bi: false, inP: "Feature flag rules & kill switch", outP: "Sub-second flag state ACK", desc: "Feature Flag Service controls runtime feature activation across Prod Fleet" },
      { a: 1, b: 6, flow: "Canary Metrics", proto: "Statistical Sample", bi: false, inP: "Canary latency, 5xx & mem", outP: "ACA pass/abort score", desc: "Canary Cell feeds telemetry to Automated Canary Analysis" },
      { a: 6, b: 0, flow: "Promotion Verdict", proto: "Automated Gate Signal", bi: false, inP: "Statistical pass or abort", outP: "Advance wave or halt", desc: "ACA Gate authorizes or halts wave promotion in Fleet Orchestrator" },
      { a: 7, b: 1, flow: "Regional Pull", proto: "Local OCI Mirror", bi: false, inP: "Locally cached image layers", outP: "Fast node startup", desc: "Geo-Replicated Registry Mirror serves fast local pulls to Canary Cell" },
      { a: 8, b: 2, flow: "Graceful Drain", proto: "PDB + PreStop Hook", bi: false, inP: "Drain signal + in-flight wait", outP: "Zero-drop termination ACK", desc: "Drain Controller ensures clean connection draining on Prod Fleet" },
      { a: 0, b: 9, flow: "Release Audit", proto: "Wave Event Webhook", bi: false, inP: "Wave SHA, owner & bake score", outP: "Logged incident/audit notice", desc: "Fleet Orchestrator notifies ChatOps & Incident Hook on wave transitions" }
    ]
  },
  {
    id: "cicd_iac_ephemeral",
    disc: "CI/CD & Deploy",
    title: "Immutable IaC & Ephemeral Preview Pipeline",
    brief: "Eliminate 'works on my machine' drift using declarative Infrastructure-as-Code, policy-as-code plan checks, ephemeral PR environments, and drift reconciliation.",
    takeaways: [
      "Locking remote IaC state prevents concurrent applies from corrupting shared cloud infrastructure.",
      "Policy-as-code checks (OPA/Checkov) catch misconfigured security groups and cost bombs during PR plan review.",
      "Ephemeral PR preview environments validate real infrastructure changes and auto-destroy on merge to save cost."
    ],
    nodes: [
      { role: "IaC Repo", plane: "cicd", col: 0, row: 1, name: "Versioned IaC Module Repo", tech: "Terraform / OpenTofu / Pulumi", icon: "cicd", protocol: "Pinned Module SemVer", desc: "Stores reviewed, reusable infrastructure modules with semantic versioning and PR branch protection." },
      { role: "Plan Runner", plane: "cicd", col: 1.1, row: 1, name: "Isolated IaC Plan/Apply Runner", tech: "Atlantis / Spacelift / TFC", icon: "cicd", protocol: "OIDC Short-Lived Cloud Auth", desc: "Executes deterministic infrastructure plans in isolated containers using short-lived OIDC federation." },
      { role: "Remote State", plane: "data", col: 2.2, row: 0.4, name: "Encrypted Locked State Backend", tech: "S3 + KMS + DynamoDB Lock", icon: "db", protocol: "Atomic State Lease", desc: "Persists encrypted IaC state files with strict distributed locking and versioned recovery snapshots." },
      { role: "Policy Gate", plane: "security", col: 2.2, row: 1.7, name: "Policy-as-Code & FinOps Plan Gate", tech: "OPA / Checkov / Infracost", icon: "sec", protocol: "JSON Plan Evaluation", desc: "Evaluates every Terraform plan JSON for security violations, compliance tags, and monthly cost spikes." },
      { role: "Ephemeral Env", plane: "compute", col: 3.2, row: 0.5, name: "Ephemeral PR Preview Stack", tech: "Per-PR Isolated Namespace/VPC", icon: "cloud", protocol: "Auto-Provision + TTL Destroy", desc: "Spins up a short-lived parity preview environment per pull request and tears it down automatically on merge." },
      { role: "Prod Infra", plane: "compute", col: 3.2, row: 1.8, name: "Immutable Production Infrastructure", tech: "Signed Approved Apply", icon: "cloud", protocol: "Locked Main-Branch Apply", desc: "Target production cloud resources modified exclusively through audited, policy-verified IaC applies." },
      { role: "Drift Detector", plane: "obs", col: 2.2, row: 2.6, name: "Scheduled Cloud Drift Detector", tech: "Periodic Plan Diff Worker", icon: "obs", protocol: "Read-Only Refresh Diff", desc: "Continuously compares live cloud APIs against remote IaC state to alert on out-of-band console edits." },
      { role: "Golden Image", plane: "cicd", col: 0.2, row: 0.1, name: "Immutable VM/AMI Image Factory", tech: "Packer + CIS Hardening", icon: "cicd", protocol: "Signed Golden AMI/Image", desc: "Pre-bakes CIS-hardened OS images with security patches so compute nodes never run live setup scripts." },
      { role: "Smoke Verifier", plane: "test", col: 3.2, row: 2.6, name: "Post-Apply Infra Test Suite", tech: "Terratest / InSpec", icon: "test", protocol: "Live Assertion Probe", desc: "Verifies TLS endpoints, IAM boundaries, and backup flags automatically after preview/prod applies." },
      { role: "Secret Vault", plane: "security", col: 0.2, row: 2.2, name: "OIDC Identity & Secret Broker", tech: "Workload Identity Federation", icon: "sec", protocol: "JWT -> Scoped Cloud Token", desc: "Exchanges signed CI OIDC tokens for brief least-privilege cloud credentials per workspace." }
    ],
    antiPatterns: [
      { name: "Local Laptop State File", tech: "terraform.tfstate on Disk", icon: "floppy", desc: "Runs infrastructure applies from individual engineers' laptops storing state files locally.", risk: "Causes concurrent apply collisions, leaks plaintext secrets on laptops, and loses infrastructure state." },
      { name: "Console ClickOps Snowflake", tech: "Manual Web Portal Edits", icon: "sticky", desc: "Manually tweaks firewall rules, IAM policies, and instance sizes directly in the cloud console.", risk: "Creates unreproducible snowflake environments that break disaster recovery and revert on next deploy." },
      { name: "Mutable Runtime Bootstrap", tech: "curl | bash on Boot", icon: "spaghetti", desc: "Fetches unpinned third-party packages from the internet every time an autoscaling node boots up.", risk: "Fails autoscaling when upstream repos hiccup and opens a trivial supply-chain compromise vector." },
      { name: "Long-Lived Shared Staging", tech: "Single Broken Dev Env", icon: "rotary", desc: "Forces 40 engineers to share one constantly half-broken staging environment for all pull requests.", risk: "Creates merge queues, flaky tests, and false confidence from leftover manual state." }
    ],
    edges: [
      { a: 0, b: 1, flow: "PR Plan Trigger", proto: "Signed Git Webhook", bi: false, inP: "IaC module diff + PR metadata", outP: "Plan summary comment on PR", desc: "IaC Module Repo triggers isolated plans in Plan/Apply Runner" },
      { a: 1, b: 2, flow: "State Lock/Sync", proto: "Atomic Lease + KMS", bi: true, inP: "Lock request + updated state", outP: "Exclusive lease & encrypted state", desc: "Plan/Apply Runner acquires distributed lock on Encrypted Remote State" },
      { a: 1, b: 3, flow: "Plan Policy Check", proto: "Plan JSON -> OPA", bi: true, inP: "Proposed resource diff + cost", outP: "Compliance & budget verdict", desc: "Plan Runner evaluates every diff through Policy-as-Code & FinOps Gate" },
      { a: 1, b: 4, flow: "Preview Spin-Up", proto: "Ephemeral Apply + TTL", bi: false, inP: "PR-scoped stack parameters", outP: "Live preview URL + destroy timer", desc: "Plan Runner provisions isolated Ephemeral PR Preview Stack" },
      { a: 3, b: 5, flow: "Approved Apply", proto: "Main-Branch Release", bi: false, inP: "Policy-passed production plan", outP: "Provisioned immutable resources", desc: "Policy Gate authorizes clean applies into Immutable Production Infra" },
      { a: 6, b: 5, flow: "Drift Refresh", proto: "Read-Only Cloud API", bi: true, inP: "Live resource state inspection", outP: "Console drift diff alert", desc: "Drift Detector compares live Production Infra against expected state" },
      { a: 6, b: 2, flow: "State Compare", proto: "Encrypted State Read", bi: false, inP: "State checksum read", outP: "Baseline expected graph", desc: "Drift Detector reads baseline declarations from Remote State" },
      { a: 7, b: 0, flow: "Hardened Image ID", proto: "Signed AMI Version", bi: false, inP: "CIS-hardened golden image ID", outP: "Pinned module variable", desc: "Golden Image Factory publishes immutable image IDs to IaC Repo" },
      { a: 4, b: 8, flow: "Preview Verify", proto: "Terratest / InSpec", bi: true, inP: "Preview endpoints & policies", outP: "Pass/fail PR check status", desc: "Infra Test Suite validates Ephemeral Preview Stack before merge" },
      { a: 9, b: 1, flow: "OIDC Auth Lease", proto: "Short-Lived STS", bi: true, inP: "Signed CI OIDC JWT claim", outP: "Scoped 15-min cloud credentials", desc: "Secret Broker vends temporary OIDC credentials to IaC Plan Runner" }
    ]
  },

  // ==================== QUALITY & TESTING (3 BLUEPRINTS) ====================
  {
    id: "test_shift_left_gate",
    disc: "Testing",
    title: "Shift-Left Contract, Mutation & E2E Quality Gate",
    brief: "Catch defects before merge by uniting hermetic unit/mutation suites, consumer-driven contract verification, deterministic browser E2E, and flake quarantine.",
    takeaways: [
      "Consumer-driven contract tests catch API incompatibilities in seconds without spinning up brittle full-staging meshes.",
      "Mutation testing verifies that tests actually assert behavior rather than chasing hollow line-coverage vanity numbers.",
      "Automatic flake quarantine keeps CI signals trustworthy while tracking unstable tests to resolution."
    ],
    nodes: [
      { role: "PR CI Trigger", plane: "cicd", col: 0, row: 1, name: "Hermetic Test Orchestrator", tech: "Bazel / Affected-Graph CI", icon: "test", protocol: "Parallel Sharded Runner", desc: "Executes affected unit and integration suites in isolated ephemeral containers with deterministic seeds." },
      { role: "Contract Broker", plane: "test", col: 1.1, row: 0.4, name: "Consumer-Driven Contract Broker", tech: "Pact Broker / OpenAPI Diff", icon: "test", protocol: "Producer-Consumer Matrix", desc: "Verifies provider APIs satisfy every consumer expectation before allowing deployment to any environment." },
      { role: "Mutation Gate", plane: "test", col: 1.1, row: 1.7, name: "Coverage & Mutation Quality Gate", tech: "Stryker / PITest / Codecov", icon: "test", protocol: "Surviving-Mutant Threshold", desc: "Injects synthetic code mutations to ensure critical business logic tests truly catch regressions." },
      { role: "Artifact Hub", plane: "obs", col: 2.3, row: 1.1, name: "CI Test Telemetry & Trace Hub", tech: "Allure / JUnit / Trace Viewer", icon: "obs", protocol: "JUnit XML + Video Traces", desc: "Aggregates pass/fail statuses, DOM snapshots, network HARs, and PR merge-check annotations." },
      { role: "E2E Matrix", plane: "test", col: 2.3, row: 0.1, name: "Cross-Browser Headless E2E Grid", tech: "Playwright / Testcontainers", icon: "test", protocol: "Hermetic Browser Matrix", desc: "Runs critical customer journeys across Chromium, WebKit, and Firefox against ephemeral testcontainers." },
      { role: "A11y Scanner", plane: "test", col: 3.3, row: 0.1, name: "WCAG Accessibility & Visual Diff", tech: "axe-core / Percy Visual", icon: "test", protocol: "ARIA + Pixel Diff Gate", desc: "Audits keyboard navigation, color contrast, ARIA roles, and unintended UI regressions automatically." },
      { role: "Flake DB", plane: "data", col: 3.3, row: 1.4, name: "Flake Quarantine & Root-Cause DB", tech: "Auto-Retry + Quarantine List", icon: "db", protocol: "Failure Signature Index", desc: "Classifies flaky specs, quarantines chronic noise with owner tickets, and preserves genuine failures." },
      { role: "Fixture Factory", plane: "data", col: 0.1, row: 2.2, name: "Deterministic Synthetic Data Gen", tech: "Seeded Fixtures + Anonymizer", icon: "db", protocol: "Zero-PII Seeded State", desc: "Generates reproducible, privacy-safe test datasets instead of copying raw production PII dumps." },
      { role: "SAST/Sec Scan", plane: "security", col: 1.1, row: 2.5, name: "Shift-Left SAST & Secret Scanner", tech: "Semgrep / CodeQL / Gitleaks", icon: "sec", protocol: "AST Security Rules", desc: "Detects SQL injection, XSS, insecure deserialization, and leaked tokens right in pull requests." },
      { role: "Merge Guard", plane: "cicd", col: 3.3, row: 2.5, name: "Merge Queue & Release Gate", tech: "GitHub Merge Queue", icon: "cicd", protocol: "Green-Main Serialization", desc: "Rebases and verifies combined PR checks cleanly so main branch stays perpetually releasable." }
    ],
    antiPatterns: [
      { name: "Test-in-Prod Manual Clicking", tech: "Post-Deploy Smoke Clicks", icon: "spaghetti", desc: "Skips automated test suites and asks engineers to manually click around production after deploying.", risk: "Turns paying customers into QA testers and misses regressions in non-obvious edge flows." },
      { name: "Commented-Out Failing Asserts", tech: "xdescribe / Skip-All Flag", icon: "sticky", desc: "Disables failing assertions right before a deadline just to force a green CI pipeline badge.", risk: "Creates dangerous false confidence while shipping known broken billing or auth behavior." },
      { name: "Raw Prod PII Dump in Dev", tech: "Unmasked DB Restore", icon: "floppy", desc: "Copies unmasked live customer tables straight into shared CI test runners for integration testing.", risk: "Violates GDPR/HIPAA compliance and exposes real customer PII across developer laptops." },
      { name: "Stale Hand-Written API Mocks", tech: "Never-Updated Mock JSON", icon: "fax", desc: "Hardcodes static fake responses in frontend tests without verifying them against real backend schemas.", risk: "All unit tests pass 100% green while production breaks immediately on renamed API fields." }
    ],
    edges: [
      { a: 0, b: 1, flow: "Contract Verify", proto: "Pact / OpenAPI Matrix", bi: true, inP: "Provider & consumer contracts", outP: "Can-I-Deploy compatibility verdict", desc: "Test Orchestrator verifies service boundaries via Contract Broker" },
      { a: 0, b: 2, flow: "Mutation Audit", proto: "Coverage + Mutants", bi: false, inP: "Unit test execution & AST diff", outP: "Mutation kill-rate score", desc: "Test Orchestrator sends critical-path suites to Mutation Quality Gate" },
      { a: 1, b: 3, flow: "Contract Report", proto: "Verification Badge", bi: false, inP: "Consumer compatibility matrix", outP: "PR status summary", desc: "Contract Broker publishes verification results to Test Telemetry Hub" },
      { a: 2, b: 3, flow: "Quality Metrics", proto: "Coverage + Mutant XML", bi: false, inP: "Line, branch & mutation score", outP: "Quality gate pass/fail", desc: "Mutation Gate reports assertion strength to Test Telemetry Hub" },
      { a: 0, b: 4, flow: "E2E Dispatch", proto: "Sharded Browser Specs", bi: false, inP: "Preview build + journey specs", outP: "Playwright trace bundle", desc: "Test Orchestrator launches critical flows on Headless E2E Grid" },
      { a: 4, b: 3, flow: "Trace Upload", proto: "DOM + HAR Snapshot", bi: false, inP: "Failure screenshots & traces", outP: "Indexed PR report link", desc: "E2E Grid uploads rich debugging artifacts to Test Telemetry Hub" },
      { a: 4, b: 5, flow: "A11y & Visual", proto: "axe-core / DOM Audit", bi: true, inP: "Rendered browser DOM tree", outP: "WCAG violations & visual diff", desc: "E2E Grid invokes WCAG Accessibility & Visual Diff Scanner" },
      { a: 3, b: 6, flow: "Flake Triage", proto: "Failure Signature", bi: true, inP: "Retry outcome & error hash", outP: "Quarantine status & owner tag", desc: "Test Telemetry Hub tracks and quarantines flaky specs in Flake DB" },
      { a: 7, b: 0, flow: "Seeded Fixtures", proto: "Zero-PII Synthetic Data", bi: false, inP: "Deterministic seeded entities", outP: "Isolated test DB state", desc: "Synthetic Data Gen provides clean reproducible state to Test Orchestrator" },
      { a: 0, b: 8, flow: "Security Scan", proto: "SAST / Secret AST", bi: false, inP: "Changed source files & diffs", outP: "Zero-high-finding pass/fail", desc: "Test Orchestrator runs Shift-Left SAST & Secret Scanner on every PR" },
      { a: 3, b: 9, flow: "Merge Verdict", proto: "Aggregated Green Check", bi: false, inP: "Contract, E2E, Sec & Mutant pass", outP: "Automated merge authorization", desc: "Test Telemetry Hub signals Merge Queue when all quality gates pass" }
    ]
  },
  {
    id: "test_chaos_shadow",
    disc: "Testing",
    title: "Production Shadow Traffic & Chaos Fault Lab",
    brief: "Prove system resilience under realistic spikes and partial outages using sanitized traffic mirroring, distributed load generation, and steady-state chaos fault injection.",
    takeaways: [
      "Shadow traffic replays real production request distributions without risking customer data or side effects.",
      "Chaos experiments always define a measurable steady-state hypothesis and an automatic abort kill-switch.",
      "Testing failovers and circuit breakers continuously turns 3 AM outages into boring routine events."
    ],
    nodes: [
      { role: "Shadow Tap", plane: "edge", col: 0, row: 1, name: "PII-Redacted Traffic Shadow Tap", tech: "Envoy Mirror / GoReplay", icon: "hub", protocol: "Async Read-Only Fork", desc: "Mirrors a live percentage of sanitized production requests asynchronously without adding user latency." },
      { role: "Load Driver", plane: "test", col: 1.1, row: 1, name: "Distributed Load & Soak Driver", tech: "k6 / Locust / Gatling Grid", icon: "test", protocol: "p95/p99 Spike & Soak", desc: "Amplifies mirrored and synthetic profiles to test 3x peak bursts, connection limits, and memory leaks." },
      { role: "Target Cluster", plane: "compute", col: 2.2, row: 1, name: "Production-Parity Staging Target", tech: "Isolated Parity Cluster", icon: "cloud", protocol: "Full Mesh + Rate Guard", desc: "Production-equivalent cluster with stubbed external payment/email sinks so tests never spam customers." },
      { role: "Chaos Injector", plane: "test", col: 2.2, row: 0.1, name: "Controlled Chaos Fault Injector", tech: "Chaos Mesh / FIS / Gremlin", icon: "test", protocol: "Blast-Radius Scoped Faults", desc: "Injects packet loss, AZ blackholes, DNS latency, and pod kills under strict blast-radius guardrails." },
      { role: "Steady Guard", plane: "obs", col: 3.2, row: 0.6, name: "Steady-State & Abort Guard", tech: "Prometheus SLO Watchdog", icon: "obs", protocol: "Auto-Halt Kill Switch", desc: "Monitors golden SLOs during chaos runs and immediately halts fault injection if safety limits breach." },
      { role: "Diff Analyzer", plane: "test", col: 3.2, row: 1.7, name: "Canary vs Baseline Diff Engine", tech: "Latency & Payload Comparator", icon: "test", protocol: "Statistical Regression Diff", desc: "Compares error rates, payload schemas, and p99 latency histograms between baseline and candidate." },
      { role: "External Stubs", plane: "arch", col: 2.2, row: 2.3, name: "Side-Effect Isolation Virtualizer", tech: "WireMock / Mountebank", icon: "arch", protocol: "Deterministic Fault Stubs", desc: "Intercepts outbound payment, SMS, and partner calls so shadow replays never trigger real charges." },
      { role: "PII Scrubber", plane: "security", col: 0.1, row: 0.1, name: "Real-Time Payload PII Scrubber", tech: "Tokenization & Redact Filter", icon: "sec", protocol: "Zero-PII Mirror Rule", desc: "Strips auth cookies, card PANs, and SSNs from mirrored production traffic before leaving prod." },
      { role: "GameDay Repo", plane: "arch", col: 1.1, row: 2.4, name: "GameDay Runbook & Hypothesis DB", tech: "Versioned Resilience Scenarios", icon: "arch", protocol: "Experiment Spec YAML", desc: "Documents expected failure behaviors, RTO/RPO hypotheses, and verified incident remediation steps." },
      { role: "Resilience Report", plane: "obs", col: 3.2, row: 2.6, name: "SLO Resilience Scorecard", tech: "Release Readiness Report", icon: "obs", protocol: "Chaos Maturity Metrics", desc: "Publishes verified peak throughput, failover recovery time, and circuit-breaker pass/fail evidence." }
    ],
    antiPatterns: [
      { name: "Unscrubbed Prod-to-Dev Replay", tech: "Raw Prod Credentials Mirror", icon: "spaghetti", desc: "Forwards raw production requests including live Stripe keys and customer emails straight into staging.", risk: "Double-charges real customers, sends duplicate emails, and leaks live session tokens into test logs." },
      { name: "Unbounded Prod Chaos Friday", tech: "Random Kill -9 Without Abort", icon: "rotary", desc: "Terminates random production database nodes without a steady-state hypothesis or automated abort switch.", risk: "Turns a resilience test into a self-inflicted prolonged outage with no learning." },
      { name: "Single-Laptop Load Test", tech: "Local curl / ab Loop", icon: "floppy", desc: "Runs load tests from one developer laptop hitting a tiny 1-core staging VM.", risk: "Bottlenecks on laptop ephemeral ports and fails to predict real multi-node production saturation." },
      { name: "Average-Latency-Only Pass", tech: "Ignore p99 & Error Tail", icon: "sticky", desc: "Declares performance tests passed because mean latency is 40ms while ignoring p99 timeouts at 8 seconds.", risk: "Hides tail-latency amplification that causes cascading retries for high-value power users." }
    ],
    edges: [
      { a: 0, b: 1, flow: "Traffic Feed", proto: "Sanitized Replay Profile", bi: false, inP: "Realistic prod request mix", outP: "Amplified load schedule", desc: "Shadow Tap feeds realistic request distributions to Distributed Load Driver" },
      { a: 1, b: 2, flow: "Stress & Soak", proto: "HTTP/gRPC Spike Grid", bi: true, inP: "3x peak concurrent requests", outP: "Target response & p99 timing", desc: "Distributed Load Driver stresses Production-Parity Target Cluster" },
      { a: 3, b: 2, flow: "Fault Injection", proto: "Scoped Latency/Pod Kill", bi: false, inP: "AZ blackhole / packet loss fault", outP: "Fault active telemetry", desc: "Chaos Fault Injector applies bounded failure scenarios to Target Cluster" },
      { a: 2, b: 4, flow: "Steady-State Probe", proto: "SLO Heartbeat", bi: false, inP: "Live error rate & p99 saturation", outP: "Within-bounds / abort signal", desc: "Target Cluster streams health signals to Steady-State Abort Guard" },
      { a: 4, b: 3, flow: "Emergency Abort", proto: "Kill-Switch Webhook", bi: false, inP: "Safety threshold breach alert", outP: "Immediate fault rollback ACK", desc: "Steady-State Guard halts Chaos Injector immediately on safety breach" },
      { a: 2, b: 5, flow: "Response Capture", proto: "Histogram & Schema Diff", bi: false, inP: "Candidate output & tail timings", outP: "Regression pass / fail diff", desc: "Target Cluster sends outputs to Canary vs Baseline Diff Engine" },
      { a: 2, b: 6, flow: "Isolated Egress", proto: "Virtualized Partner Stub", bi: true, inP: "Outbound payment/email request", outP: "Safe stubbed response / fault", desc: "Target Cluster routes external side effects to Side-Effect Virtualizer" },
      { a: 7, b: 0, flow: "PII Redaction", proto: "Tokenize & Strip Filter", bi: true, inP: "Raw mirrored HTTP headers/body", outP: "Zero-PII sanitized payload", desc: "PII Scrubber strips sensitive tokens before Shadow Tap exports traffic" },
      { a: 8, b: 3, flow: "Experiment Spec", proto: "Hypothesis YAML", bi: false, inP: "Blast radius, fault & hypothesis", outP: "Scheduled GameDay run ID", desc: "GameDay Repo defines bounded experiments for Chaos Injector" },
      { a: 5, b: 9, flow: "Scorecard Publish", proto: "Resilience Evidence", bi: false, inP: "Peak RPS, p99 & failover RTO", outP: "Signed release scorecard", desc: "Diff Engine publishes resilience proof to SLO Scorecard" }
    ]
  },
  {
    id: "test_ai_eval_harness",
    disc: "Testing",
    title: "AI/LLM Groundedness & Red-Team Eval Grid",
    brief: "Evaluate non-deterministic LLM/RAG applications systematically using golden datasets, adversarial red-teaming, LLM-as-a-judge rubrics, and regression CI gates.",
    takeaways: [
      "Deterministic unit tests alone cannot validate probabilistic LLMs—golden datasets and rubric judges are essential.",
      "Automated adversarial red-teaming catches jailbreaks, PII extraction, and bias before model or prompt upgrades ship.",
      "Tracking cost, latency, and faithfulness side-by-side prevents accuracy gains that blow token budgets."
    ],
    nodes: [
      { role: "Golden Dataset", plane: "data", col: 0, row: 1, name: "Curated Golden Q&A Dataset", tech: "Versioned Eval Corpus", icon: "db", protocol: "JSONL + Expected Citations", desc: "Version-controlled benchmark set covering edge cases, multi-hop questions, and historical prod failures." },
      { role: "Eval Runner", plane: "test", col: 1.1, row: 1, name: "Parallel AI Eval Orchestrator", tech: "Promptfoo / DeepEval / Braintrust", icon: "test", protocol: "Batch Candidate Replay", desc: "Executes candidate prompts, retrievers, and models across hundreds of benchmark cases in parallel." },
      { role: "Target AI App", plane: "ai", col: 2.2, row: 0.4, name: "Candidate RAG / Agent Under Test", tech: "Staged Prompt + Model Ver", icon: "ai", protocol: "Inference + Retrieved Chunks", desc: "Isolated staging build returning completions, retrieved citations, tool calls, and token usage." },
      { role: "Rubric Judge", plane: "ai", col: 2.2, row: 1.7, name: "Calibrated LLM & Code Grader", tech: "Faithfulness + JSON Validator", icon: "test", protocol: "Deterministic + Rubric Score", desc: "Combines strict JSON/citation code assertions with calibrated LLM-judge groundedness scoring." },
      { role: "Red-Team Suite", plane: "security", col: 0.1, row: 0.1, name: "Adversarial Red-Team Generator", tech: "Garak / PyRIT Attack Bank", icon: "sec", protocol: "Injection & Exfil Probes", desc: "Fires automated jailbreaks, indirect prompt injections, and PII extraction attacks at the candidate." },
      { role: "Regression Gate", plane: "cicd", col: 3.2, row: 1.1, name: "CI Model/Prompt Regression Gate", tech: "Threshold Delta Blocker", icon: "cicd", protocol: "Quality vs Cost Gate", desc: "Blocks prompt or model promotion if faithfulness drops, toxicity rises, or token cost spikes." },
      { role: "Human Annotate", plane: "arch", col: 2.2, row: 2.6, name: "SME Human Calibration Queue", tech: "Label Studio / Argilla", icon: "arch", protocol: "Cohen's Kappa Alignment", desc: "Samples low-confidence or disputed completions for domain experts to calibrate automated judges." },
      { role: "Prod Feedback", plane: "obs", col: 0.1, row: 2.2, name: "Prod Thumbs-Down Harvest Pipe", tech: "Sanitized Failure Capture", icon: "obs", protocol: "PII-Stripped Case Export", desc: "Converts anonymized production hallucinations and user escalations into permanent regression cases." },
      { role: "Cost/Lat Bench", plane: "obs", col: 3.2, row: 2.3, name: "Token Cost & TTFT Profiler", tech: "Time-to-First-Token Bench", icon: "obs", protocol: "p95 TTFT + $/1k Calls", desc: "Measures time-to-first-token, output throughput, and projected monthly spend across model candidates." },
      { role: "Eval Ledger", plane: "data", col: 3.2, row: 0.1, name: "Experiment Comparison Ledger", tech: "Immutable Eval Leaderboard", icon: "db", protocol: "Model/Prompt Matrix", desc: "Stores side-by-side historical eval runs so teams can audit why a model version was promoted." }
    ],
    antiPatterns: [
      { name: "Vibe-Check 3 Prompts Manually", tech: "Ad-hoc Chat Window Test", icon: "sticky", desc: "Tests a major prompt or model migration by typing three casual questions in a chat box before shipping.", risk: "Completely misses subtle citation regressions, format breaks, and safety vulnerabilities." },
      { name: "Same-Model Uncalibrated Judge", tech: "Self-Grading Bias Loop", icon: "rotary", desc: "Uses an uncalibrated copy of the exact model under test to grade its own answers with no human baseline.", risk: "Suffers from self-preference bias and silently rewards verbose hallucinations." },
      { name: "Train-on-Test Benchmark Leak", tech: "Eval Qs in Few-Shot Prompt", icon: "spaghetti", desc: "Pastes golden evaluation questions directly into the production system prompt examples.", risk: "Inflates benchmark scores to 99% while failing completely on real unseen customer queries." },
      { name: "Ignore Prompt Injection Tests", tech: "Happy-Path Only Eval", icon: "fax", desc: "Evaluates only polite well-formed user questions without adversarial jailbreak or exfiltration suites.", risk: "Ships assistants trivially tricked into leaking system prompts or calling forbidden tools." }
    ],
    edges: [
      { a: 0, b: 1, flow: "Benchmark Feed", proto: "Versioned JSONL", bi: false, inP: "Golden queries + expected facts", outP: "Run manifest ID", desc: "Golden Dataset supplies curated regression cases to Eval Orchestrator" },
      { a: 1, b: 2, flow: "Candidate Invoke", proto: "Batch Inference API", bi: true, inP: "Eval prompts & context cases", outP: "Completions, citations & tokens", desc: "Eval Orchestrator executes benchmark cases against Candidate AI App" },
      { a: 1, b: 3, flow: "Rubric Grading", proto: "Code + Judge Eval", bi: true, inP: "Query, citations, output & gold", outP: "Faithfulness & schema scores", desc: "Eval Orchestrator scores candidate outputs via Calibrated Rubric Judge" },
      { a: 4, b: 1, flow: "Adversarial Suite", proto: "Red-Team Attack Vectors", bi: false, inP: "Jailbreak & PII-exfil prompts", outP: "Attack success rate (ASR)", desc: "Red-Team Generator injects adversarial security probes into Eval Runner" },
      { a: 3, b: 5, flow: "Quality Verdict", proto: "Delta Threshold Check", bi: false, inP: "Faithfulness, ASR & format pass", outP: "Promote / block CI verdict", desc: "Rubric Judge feeds scored results into CI Regression Gate" },
      { a: 6, b: 3, flow: "Judge Calibration", proto: "SME Alignment Labels", bi: true, inP: "Disputed edge-case samples", outP: "Calibrated rubric weights", desc: "Human SME Queue calibrates automated Rubric Judge accuracy" },
      { a: 7, b: 0, flow: "Failure Harvest", proto: "Sanitized Case Append", bi: false, inP: "Anonymized prod hallucination", outP: "New golden regression ID", desc: "Prod Feedback Pipeline grows Golden Dataset from real failures" },
      { a: 2, b: 8, flow: "Perf Profiling", proto: "TTFT & Token Telemetry", bi: false, inP: "Latency, prompt/output tokens", outP: "Cost-per-1k & p95 TTFT", desc: "Candidate AI App reports token cost & latency to TTFT Profiler" },
      { a: 8, b: 5, flow: "Budget Check", proto: "Cost/Latency Bound", bi: false, inP: "Projected spend & p95 TTFT", outP: "Budget compliance pass/fail", desc: "TTFT Profiler enforces latency and cost ceilings at Regression Gate" },
      { a: 5, b: 9, flow: "Audit Archive", proto: "Signed Eval Record", bi: false, inP: "Prompt SHA, model & score delta", outP: "Leaderboard entry commit", desc: "Regression Gate archives every promotion verdict in Eval Ledger" }
    ]
  },

  // ==================== SECURITY & ZERO-TRUST (3 BLUEPRINTS) ====================
  {
    id: "sec_zero_trust_identity",
    disc: "Security",
    title: "Zero-Trust Identity, SSO & OPA Policy Mesh",
    brief: "Eliminate implicit perimeter trust by enforcing phishing-resistant SSO federation, continuous OPA policy evaluation, ReBAC authorization, and immutable SIEM auditing.",
    takeaways: [
      "Zero-Trust verifies user identity, device posture, and resource permissions on every single request.",
      "Externalizing authorization into OPA and ReBAC stores eliminates inconsistent role checks scattered across code.",
      "Dual-approval break-glass flows with full SIEM replay keep emergency access safe and auditable."
    ],
    nodes: [
      { role: "Edge WAF", plane: "edge", col: 0, row: 1, name: "Edge WAF & Bot Mitigation", tech: "Cloudflare / AWS WAF", icon: "sec", protocol: "TLS 1.3 / L7 Rate Guard", desc: "Stops credential stuffing, OWASP injection payloads, and volumetric L7 floods before reaching auth endpoints." },
      { role: "SSO Broker", plane: "security", col: 1.1, row: 1, name: "OIDC / SAML SSO Session Broker", tech: "Auth0 / Keycloak / Envoy Auth", icon: "sec", protocol: "OAuth 2.1 + PKCE / SAML 2.0", desc: "Coordinates single sign-on handshakes, short-lived JWT issuance, token revocation, and step-up auth." },
      { role: "Enterprise IdP", plane: "security", col: 1.1, row: 0.1, name: "Phishing-Resistant Enterprise IdP", tech: "Okta / Entra ID + WebAuthn", icon: "sec", protocol: "FIDO2 Passkey + Device Posture", desc: "Federated identity authority verifying hardware-backed MFA and managed device health attestations." },
      { role: "OPA Policy", plane: "security", col: 2.2, row: 1, name: "Zero-Trust OPA Policy Engine", tech: "Open Policy Agent / Cedar", icon: "sec", protocol: "Per-Request Context Eval", desc: "Evaluates identity claims, device posture, geo-risk, and resource actions continuously on every call." },
      { role: "AuthZ Store", plane: "data", col: 3.2, row: 0.4, name: "Fine-Grained ReBAC/ABAC Store", tech: "SpiceDB / OpenFGA / Zanzibar", icon: "db", protocol: "Relation Graph Check", desc: "Resolves document, tenant, and hierarchy permissions in milliseconds using relationship graphs." },
      { role: "mTLS Workload", plane: "compute", col: 3.2, row: 1.6, name: "SPIFFE mTLS Service Mesh", tech: "Istio / SPIRE Workload ID", icon: "sec", protocol: "Rotating X.509 SVID mTLS", desc: "Authenticates every east-west microservice call using short-lived cryptographic workload identities." },
      { role: "Secrets Vault", plane: "security", col: 2.2, row: 2.2, name: "Dynamic Secrets & Token Vault", tech: "HashiCorp Vault / Secrets Mgr", icon: "sec", protocol: "Dynamic Lease + Auto-Revoke", desc: "Generates short-lived DB/API credentials on demand and revokes leases automatically on expiry." },
      { role: "KMS HSM", plane: "security", col: 3.2, row: 2.6, name: "FIPS 140-3 HSM-Backed KMS", tech: "CloudHSM / AWS KMS", icon: "sec", protocol: "Envelope Key Wrap / Sign", desc: "Protects root signing and encryption keys inside tamper-resistant hardware security modules." },
      { role: "SIEM Pipeline", plane: "obs", col: 1.1, row: 2.4, name: "Immutable SIEM & Audit Stream", tech: "Chronicle / Splunk / Sentinel", icon: "obs", protocol: "WORM OCSF Security Logs", desc: "Correlates authentication events, policy denies, and privilege changes for threat detection." },
      { role: "Break-Glass", plane: "security", col: 0.1, row: 2.4, name: "Dual-Approval Break-Glass PAM", tech: "Just-in-Time Elevation Vault", icon: "sec", protocol: "2-Person Time-Bound Grant", desc: "Provides audited, time-limited emergency admin elevation with full session recording and automatic expiry." }
    ],
    antiPatterns: [
      { name: "Trust-Internal-IP Perimeter", tech: "Skip Auth Inside VPC", icon: "spaghetti", desc: "Skips authentication and TLS between backend services simply because they share a private VPC subnet.", risk: "Allows any single compromised pod to move laterally across every database and admin API." },
      { name: "Client-Supplied Role Header", tech: "Trust X-User-Role: admin", icon: "sticky", desc: "Reads user permissions from an unsigned HTTP header or client-editable cookie without IdP verification.", risk: "Enables trivial privilege escalation to full administrator with one curl command." },
      { name: "Shared Static Admin Login", tech: "Team-Wide Root Password", icon: "rotary", desc: "Shares one permanent administrator username and password across operations engineers without MFA.", risk: "Destroys audit attribution and turns any single phished credential into total compromise." },
      { name: "Disabled TLS Cert Verification", tech: "verify=False / InsecureSkip", icon: "floppy", desc: "Disables certificate chain validation in service clients to silence expired internal cert errors.", risk: "Opens encrypted service traffic to trivial man-in-the-middle interception and credential theft." }
    ],
    edges: [
      { a: 0, b: 1, flow: "Filtered Auth Ingress", proto: "TLS 1.3 / WAF Clean", bi: true, inP: "Rate-limited HTTPS login/API req", outP: "Scoped session / 403 block", desc: "Edge WAF protects SSO Session Broker from bot and L7 attacks" },
      { a: 1, b: 2, flow: "Federated MFA", proto: "OIDC / SAML + FIDO2", bi: true, inP: "Auth challenge + PKCE nonce", outP: "Signed claims + device posture", desc: "SSO Broker delegates phishing-resistant login to Enterprise IdP" },
      { a: 1, b: 3, flow: "Policy Evaluation", proto: "JWT + Context Policy", bi: true, inP: "Subject claims, action & posture", outP: "OPA allow / step-up / deny", desc: "SSO Broker enforces continuous zero-trust checks via OPA Engine" },
      { a: 3, b: 4, flow: "ReBAC Lookup", proto: "Zanzibar Tuple Check", bi: true, inP: "User-to-resource relation query", outP: "Fine-grained permission grant", desc: "OPA Policy Engine resolves resource ownership in ReBAC AuthZ Store" },
      { a: 3, b: 5, flow: "East-West AuthZ", proto: "mTLS SVID + Policy", bi: true, inP: "Verified workload & user context", outP: "Authorized service response", desc: "OPA enforces request-level policy across SPIFFE mTLS Service Mesh" },
      { a: 6, b: 5, flow: "Dynamic Cred Lease", proto: "Short-Lived Lease", bi: true, inP: "SPIFFE identity attestation", outP: "15-min rotated DB/API cred", desc: "Dynamic Secrets Vault issues short-lived credentials to mTLS Mesh" },
      { a: 7, b: 6, flow: "HSM Root Seal", proto: "FIPS 140-3 Envelope", bi: true, inP: "Vault master-key unwrap/sign", outP: "Hardware-protected key material", desc: "HSM-Backed KMS seals and rotates root keys for Secrets Vault" },
      { a: 3, b: 8, flow: "Decision Audit", proto: "OCSF JSON Log Stream", bi: false, inP: "Every allow/deny decision + actor", outP: "Immutable SIEM record", desc: "OPA Engine streams continuous authorization telemetry to SIEM Pipeline" },
      { a: 1, b: 8, flow: "Auth Audit", proto: "Login & Anomaly Logs", bi: false, inP: "MFA failures, geo shifts & grants", outP: "Correlated SIEM alert", desc: "SSO Broker emits authentication events to Immutable SIEM Pipeline" },
      { a: 9, b: 8, flow: "Break-Glass Replay", proto: "High-Priority PAM Log", bi: false, inP: "Dual-approver ID + session log", outP: "Audited security alert", desc: "Break-Glass PAM logs every emergency elevation directly to SIEM" }
    ]
  },
  {
    id: "sec_workload_vault_kms",
    disc: "Security",
    title: "Workload Identity (SPIFFE) & Envelope Encryption",
    brief: "Eliminate static secrets entirely using cryptographic workload attestation, short-lived mTLS certificates, envelope KMS encryption, and automated key rotation.",
    takeaways: [
      "Platform-attested SPIFFE identities prove *what* workload is calling without ever storing static API keys.",
      "Envelope encryption (HSM root key wrapping per-record data keys) enables fast local encryption and instant crypto-shredding.",
      "Automated dual-slot rotation rotates certificates and DB passwords seamlessly with zero downtime."
    ],
    nodes: [
      { role: "Node Attestor", plane: "security", col: 0, row: 1, name: "SPIRE Node & Pod Attestor", tech: "SPIFFE / SPIRE Server", icon: "sec", protocol: "Cloud/K8s Metadata Proof", desc: "Cryptographically verifies node identity and Kubernetes pod selectors before issuing workload credentials." },
      { role: "Cert Authority", plane: "security", col: 1.1, row: 0.4, name: "Short-Lived Internal PKI CA", tech: "SPIRE CA / cert-manager", icon: "sec", protocol: "1-Hour X.509 SVID", desc: "Mints automatically rotating short-lived X.509 certificates so leaked certs expire before misuse." },
      { role: "Workload Mesh", plane: "compute", col: 2.2, row: 1, name: "Attested Microservice Fleet", tech: "mTLS Sidecar / Workload API", icon: "cloud", protocol: "Strict mTLS 1.3", desc: "Consumes rotating SVIDs via Unix domain socket to authenticate service-to-service and vault calls." },
      { role: "Secrets Engine", plane: "security", col: 1.1, row: 1.8, name: "Dynamic Credential Vault", tech: "HashiCorp Vault DB Engine", icon: "sec", protocol: "Just-in-Time DB Users", desc: "Creates unique per-pod temporary database roles and revokes them automatically when pods terminate." },
      { role: "HSM Root KMS", plane: "security", col: 2.2, row: 2.3, name: "Multi-Region HSM Root KMS", tech: "CloudHSM / FIPS 140-3 KMS", icon: "sec", protocol: "GenerateDataKey / Unwrap", desc: "Generates and wraps Data Encryption Keys (DEKs) while root KEKs never leave tamper-proof hardware." },
      { role: "Encrypted Store", plane: "data", col: 3.2, row: 1.0, name: "Envelope-Encrypted Data Tier", tech: "Per-Tenant DEK Storage", icon: "db", protocol: "AES-256-GCM + Wrapped DEK", desc: "Encrypts sensitive customer records with per-tenant DEKs enabling rapid cryptographic tenant erasure." },
      { role: "Key Rotator", plane: "cicd", col: 3.2, row: 2.3, name: "Zero-Downtime Key Rotator", tech: "Dual-Slot Rotation Worker", icon: "cicd", protocol: "Re-Wrap & Lease Cycle", desc: "Schedules automated KEK/DEK re-wrapping and dual-credential rotation with zero request drops." },
      { role: "Revocation Bus", plane: "security", col: 2.2, row: 0.0, name: "Instant Revocation & CRL Bus", tech: "OCSP / Lease Revoker", icon: "sec", protocol: "Emergency Kill Signal", desc: "Broadcasts immediate lease and certificate revocation across proxies on compromise detection." },
      { role: "Secret Scanner", plane: "test", col: 0.1, row: 0.1, name: "CI & Runtime Secret Guard", tech: "Gitleaks / TruffleHog", icon: "test", protocol: "Entropy & Pattern Gate", desc: "Prevents developers from accidentally re-introducing static credentials into repos or containers." },
      { role: "Crypto Audit", plane: "obs", col: 0.1, row: 2.3, name: "KMS & Lease Audit Ledger", tech: "Immutable Access Trail", icon: "obs", protocol: "Signed Key-Usage Logs", desc: "Records every certificate mint, DEK unwrap, and secret lease with cryptographic actor identity." }
    ],
    antiPatterns: [
      { name: "Hardcoded Env-Var DB Password", tech: "Plaintext ConfigMap/Env", icon: "sticky", desc: "Injects one shared never-expiring database password as a plaintext environment variable across 200 pods.", risk: "Exposed in crash dumps, debug endpoints, and container specs with no ability to revoke one pod." },
      { name: "10-Year Self-Signed Root Cert", tech: "Manual OpenSSL Wildcard", icon: "floppy", desc: "Generates a single 10-year wildcard TLS certificate shared by every internal service.", risk: "One leaked private key compromises the entire fleet and nobody remembers how to rotate it safely." },
      { name: "Single Global Static AES Key", tech: "Shared Key in App Code", icon: "spaghetti", desc: "Encrypts all customer PII with one hardcoded symmetric key embedded inside the application binary.", risk: "Prevents key rotation, violates compliance, and compromises all tenants if the binary leaks." },
      { name: "Unencrypted Backup Key Export", tech: "Plaintext Key File Backup", icon: "tape", desc: "Exports raw KMS master keys to a shared file server for convenience.", risk: "Completely invalidates HSM hardware protection and invites silent offline decryption." }
    ],
    edges: [
      { a: 0, b: 1, flow: "Attested Mint", proto: "SPIFFE Proof -> CSR", bi: true, inP: "Verified node & pod selector", outP: "Signed 1-hour X.509 SVID", desc: "Node Attestor authorizes Internal PKI CA to mint workload SVIDs" },
      { a: 1, b: 2, flow: "SVID Delivery", proto: "Workload API Socket", bi: false, inP: "Rotating mTLS cert + trust bundle", outP: "Active workload mTLS identity", desc: "Internal PKI CA delivers rotating certificates to Attested Workload Mesh" },
      { a: 0, b: 3, flow: "Identity Trust", proto: "SPIFFE JWT Verify", bi: false, inP: "Attested workload identity policy", outP: "Authorized vault role mapping", desc: "Node Attestor anchors workload trust for Dynamic Credential Vault" },
      { a: 3, b: 2, flow: "Dynamic Lease", proto: "Temp DB Cred Lease", bi: true, inP: "Workload SVID auth request", outP: "Per-pod temporary credentials", desc: "Dynamic Credential Vault vends just-in-time creds to Workload Mesh" },
      { a: 2, b: 5, flow: "Encrypted I/O", proto: "AES-256-GCM + mTLS", bi: true, inP: "Ciphertext + wrapped DEK header", outP: "Verified encrypted record", desc: "Attested Workloads read/write Envelope-Encrypted Data Tier" },
      { a: 4, b: 5, flow: "Envelope Key Wrap", proto: "HSM GenerateDataKey", bi: true, inP: "DEK wrap / unwrap request", outP: "Hardware-protected DEK", desc: "HSM Root KMS wraps per-tenant DEKs for Envelope-Encrypted Data Tier" },
      { a: 4, b: 3, flow: "Vault Auto-Unseal", proto: "FIPS 140-3 Seal", bi: true, inP: "Master seal key unwrap", outP: "Hardware-backed vault seal", desc: "HSM Root KMS protects master keys of Dynamic Credential Vault" },
      { a: 6, b: 4, flow: "Key Rotation", proto: "Zero-Downtime Re-Wrap", bi: true, inP: "Scheduled KEK/DEK rotation", outP: "New key version active", desc: "Key Rotator drives automated non-disruptive rotation in HSM KMS" },
      { a: 7, b: 1, flow: "Emergency Revoke", proto: "CRL / Kill Broadcast", bi: false, inP: "Compromised SVID serial ID", outP: "Updated revocation list", desc: "Revocation Bus pushes emergency revocations to Internal PKI CA" },
      { a: 8, b: 2, flow: "No-Static-Key Gate", proto: "CI/Runtime Secret Scan", bi: false, inP: "Image & env entropy audit", outP: "Zero-hardcoded-secret pass", desc: "Secret Scanner verifies Workload Mesh contains zero static keys" },
      { a: 3, b: 9, flow: "Lease Audit", proto: "Signed Audit Stream", bi: false, inP: "Lease grant, renew & revoke", outP: "Tamper-evident audit entry", desc: "Dynamic Vault logs every credential event to Crypto Audit Ledger" }
    ]
  },
  {
    id: "sec_siem_soar_runtime",
    disc: "Security",
    title: "Cloud-Native SIEM, eBPF Runtime & SOAR Containment",
    brief: "Detect and automatically contain runtime intrusions using kernel-level eBPF sensors, normalized OCSF telemetry, correlation rules, and bounded SOAR playbooks.",
    takeaways: [
      "eBPF kernel sensors detect container escapes, unexpected shell spawns, and rogue sockets without modifying app code.",
      "Normalizing cloud, identity, and runtime logs into OCSF unlocks high-signal cross-layer threat correlation.",
      "Automated SOAR containment quarantines compromised pods in seconds while preserving forensic snapshots."
    ],
    nodes: [
      { role: "eBPF Sensor", plane: "security", col: 0, row: 0.5, name: "Kernel eBPF Runtime Sensor", tech: "Falco / Tetragon / Cilium", icon: "sec", protocol: "Syscall & Socket Events", desc: "Monitors execve, file writes, privilege escalations, and outbound sockets directly in the Linux kernel." },
      { role: "Cloud Telemetry", plane: "obs", col: 0, row: 1.8, name: "Cloud & IAM Audit Collector", tech: "CloudTrail / Audit Logs", icon: "obs", protocol: "API & Auth Event Feed", desc: "Streams control-plane API calls, IAM policy edits, and VPC flow logs across every cloud account." },
      { role: "OCSF Pipeline", plane: "arch", col: 1.1, row: 1.1, name: "OCSF Log Normalizer & Enricher", tech: "Vector / Cribl / OTel", icon: "hub", protocol: "Normalized OCSF Schema", desc: "Parses, deduplicates, and enriches raw logs with asset criticality, owner tags, and threat intel." },
      { role: "SIEM Engine", plane: "security", col: 2.2, row: 1.1, name: "Detection-as-Code SIEM Engine", tech: "Chronicle / Panther / Sigma", icon: "sec", protocol: "Real-Time Correlation Rules", desc: "Runs version-controlled Sigma/Python detections across normalized identity, network, and kernel events." },
      { role: "Threat Intel", plane: "data", col: 1.1, row: 0.1, name: "Threat Intel & IOC Feed", tech: "MISP / STIX-TAXII IOCs", icon: "db", protocol: "Malicious IP/Hash Lookup", desc: "Matches live egress domains, IPs, and binary hashes against curated C2 and vulnerability indicators." },
      { role: "SOAR Engine", plane: "cicd", col: 3.2, row: 0.6, name: "Bounded SOAR Playbook Runner", tech: "Tines / Torq / GuardDuty SOAR", icon: "cicd", protocol: "Automated Containment Action", desc: "Executes pre-approved containment playbooks—revoking sessions, isolating pods, or blocking egress IPs." },
      { role: "Forensic Vault", plane: "data", col: 3.2, row: 1.8, name: "Immutable Forensic Evidence Vault", tech: "WORM Snapshot + Memory Dump", icon: "db", protocol: "Chain-of-Custody Capture", desc: "Captures pod memory, disk snapshots, and raw event timelines before terminating compromised workloads." },
      { role: "SOC Case Hub", plane: "obs", col: 2.2, row: 2.4, name: "SOC Triage & Incident Workbench", tech: "TheHive / Jira SecOps", icon: "obs", protocol: "Deduplicated Alert Case", desc: "Groups correlated alerts into single actionable incident timelines with MITRE ATT&CK mapping." },
      { role: "Net Quarantine", plane: "security", col: 3.2, row: 2.6, name: "Dynamic NetworkPolicy Isolator", tech: "Cilium / SG Deny-All Policy", icon: "sec", protocol: "Zero-Egress Quarantine", desc: "Applies instant deny-all network policies to compromised workloads to halt lateral movement." },
      { role: "Purple Team", plane: "test", col: 0.1, row: 2.6, name: "Continuous Purple-Team Simulator", tech: "Atomic Red Team / Stratus", icon: "test", protocol: "Synthetic Attack Validation", desc: "Safely replays ATT&CK techniques weekly to verify detections and SOAR playbooks still fire accurately." }
    ],
    antiPatterns: [
      { name: "Unparsed Raw Log Swamp", tech: "Dump All Logs to Unindexed S3", icon: "tape", desc: "Stores terabytes of inconsistent raw logs in cold buckets with no OCSF normalization or real-time rules.", risk: "Makes mean-time-to-detect (MTTD) stretch into months while attackers exfiltrate data freely." },
      { name: "Alert-Fatigue Noisy Pager", tech: "Page on Every Single 404", icon: "fax", desc: "Sends thousands of uncorrelatable low-severity alerts directly to on-call engineers every day.", risk: "Causes SOC burnout so real high-severity intrusion signals get buried and ignored." },
      { name: "Delete Pod Without Forensics", tech: "Blind Auto-Kill on Alert", icon: "spaghetti", desc: "Immediately deletes compromised containers without capturing memory, network state, or audit timelines.", risk: "Destroys root-cause forensic evidence while leaving the exploited vulnerability wide open for re-entry." },
      { name: "Untested Static Detection Rules", tech: "Write-Once Never-Verified SIEM", icon: "sticky", desc: "Writes SIEM rules once during compliance audit without ever simulating attacks to confirm they trigger.", risk: "Schema upgrades silently break detections leaving the organization blind during a real breach." }
    ],
    edges: [
      { a: 0, b: 2, flow: "Kernel Event Stream", proto: "eBPF Ring Buffer", bi: false, inP: "Syscall, execve & rogue socket", outP: "Buffered telemetry ACK", desc: "eBPF Runtime Sensor streams kernel events to OCSF Normalizer" },
      { a: 1, b: 2, flow: "Control-Plane Logs", proto: "CloudTrail / IAM Feed", bi: false, inP: "IAM edits, API & VPC flow logs", outP: "Ingested batch ACK", desc: "Cloud Audit Collector feeds API & IAM logs into OCSF Normalizer" },
      { a: 2, b: 3, flow: "Normalized OCSF", proto: "Enriched Event Bus", bi: false, inP: "OCSF events + asset owner tags", outP: "Indexed SIEM commit", desc: "OCSF Pipeline delivers enriched telemetry to Detection-as-Code SIEM" },
      { a: 4, b: 2, flow: "IOC Enrichment", proto: "STIX/TAXII Match", bi: true, inP: "Observed IPs, domains & hashes", outP: "Threat confidence score", desc: "Threat Intel Feed enriches events passing through OCSF Pipeline" },
      { a: 3, b: 5, flow: "High-Conf Trigger", proto: "Signed Detection Event", bi: false, inP: "Correlated intrusion finding", outP: "Playbook execution ID", desc: "SIEM Engine triggers Bounded SOAR Playbooks on high-confidence alerts" },
      { a: 5, b: 6, flow: "Forensic Capture", proto: "WORM Snapshot API", bi: false, inP: "Snapshot & memory dump trigger", outP: "Chain-of-custody hash", desc: "SOAR captures forensic evidence before isolating or killing workloads" },
      { a: 3, b: 7, flow: "Case Correlation", proto: "ATT&CK Alert Group", bi: false, inP: "Deduplicated incident timeline", outP: "Tracked SOC case ID", desc: "SIEM Engine opens correlated incidents in SOC Triage Workbench" },
      { a: 5, b: 8, flow: "Pod Quarantine", proto: "Cilium / SG Deny-All", bi: false, inP: "Compromised pod/host selector", outP: "Network isolation confirmed", desc: "SOAR applies instant egress quarantine via NetworkPolicy Isolator" },
      { a: 5, b: 7, flow: "Playbook Status", proto: "Containment Audit", bi: false, inP: "Actions taken + forensic links", outP: "Updated incident record", desc: "SOAR posts automated containment actions back to SOC Workbench" },
      { a: 9, b: 0, flow: "Attack Simulation", proto: "Atomic Red Team", bi: false, inP: "Safe synthetic ATT&CK probe", outP: "Verified detection trigger", desc: "Purple-Team Simulator validates eBPF sensors and end-to-end detections" }
    ]
  },

  // ==================== CROSS-DISCIPLINARY / PRINCIPAL (3 BLUEPRINTS) ====================
  {
    id: "mixed_zt_rag_lakehouse",
    disc: "Mixed",
    title: "Zero-Trust Enterprise RAG & Governed LakeHouse",
    brief: "Unite Zero-Trust SSO, governed Iceberg LakeHouse data, ACL-filtered RAG inference, GitOps delivery, and FinOps unit-economics in one enterprise platform.",
    takeaways: [
      "Propagating verified SSO subject claims all the way to the vector/LakeHouse query prevents cross-tenant AI leakage.",
      "Unified OpenTelemetry pipelines connect security audits, SLO burn rates, and AI token unit-economics.",
      "GitOps + chaos verification ensures rapid AI/data releases never compromise core reliability."
    ],
    nodes: [
      { role: "SSO Identity", plane: "security", col: 0, row: 1, name: "SAML/OIDC Zero-Trust Gate", tech: "Entra/Okta + WAF + OPA", icon: "sec", protocol: "OAuth 2.1 + Scoped Claims", desc: "Authenticates users with MFA and propagates immutable tenant & RBAC claims downstream." },
      { role: "AI/API Gateway", plane: "ai", col: 1.1, row: 1, name: "Guarded Agent & API Gateway", tech: "Envoy + PII/Injection Guard", icon: "ai", protocol: "HTTPS / SSE + Guardrail", desc: "Applies schema checks, PII redaction, prompt-injection defense, and per-tenant token quotas." },
      { role: "Service Mesh", plane: "arch", col: 2.1, row: 0.6, name: "mTLS Domain Microservice Mesh", tech: "Istio / SPIFFE Services", icon: "arch", protocol: "gRPC / mTLS + Retries", desc: "Executes core business orchestration and LLM/SLM routing with circuit breaking and mTLS." },
      { role: "LakeHouse + RAG", plane: "data", col: 3.2, row: 0.6, name: "Governed Iceberg + Vector Tier", tech: "Iceberg + ACL Hybrid Vector", icon: "db", protocol: "ACID SQL + HNSW ACL", desc: "Serves governed analytical snapshots and ACL-filtered vector embeddings from one curated source." },
      { role: "GitOps Gate", plane: "cicd", col: 1.1, row: 2.2, name: "Signed GitOps Release Guard", tech: "Argo CD + Cosign Admission", icon: "cicd", protocol: "Declarative Signed Sync", desc: "Promotes signed containers, prompts, and schema migrations across clusters with auto-rollback." },
      { role: "Chaos & Eval", plane: "test", col: 2.1, row: 2.2, name: "Contract, Chaos & AI Eval Lab", tech: "Pact + Chaos Mesh + Ragas", icon: "test", protocol: "Pre-Cutover Quality Gate", desc: "Verifies API contracts, groundedness scores, and fault resilience before promoting releases." },
      { role: "KMS & Vault", plane: "security", col: 0.1, row: 0.1, name: "HSM KMS & Dynamic Secrets Vault", tech: "FIPS HSM + Vault Leases", icon: "sec", protocol: "Envelope Keys + SVIDs", desc: "Protects SAML signing keys, LakeHouse DEKs, and short-lived workload credentials." },
      { role: "OTel Bus", plane: "obs", col: 2.2, row: 1.5, name: "Unified OpenTelemetry Bus", tech: "OTel Collector + SIEM + APM", icon: "obs", protocol: "OTLP Traces/Logs/AI Spans", desc: "Unifies distributed traces, auth audits, SLO burn signals, and LLM token/citation spans." },
      { role: "Multi-Cloud DR", plane: "data", col: 3.2, row: 1.8, name: "Cross-Region Immutable DR Sync", tech: "Multi-Region WORM Vault", icon: "cloud", protocol: "Encrypted CRR + RPO Check", desc: "Replicates LakeHouse snapshots and vector indexes across regions for sovereign DR recovery." },
      { role: "FinOps Ctrl", plane: "obs", col: 3.2, row: 2.6, name: "Unit-Economics & Token FinOps", tech: "OpenCost + Per-Tenant Meter", icon: "obs", protocol: "Cost-per-Query Attribution", desc: "Attributes GPU tokens, compute, and egress spend per tenant to enforce margin guardrails." }
    ],
    antiPatterns: [
      { name: "Bypassed Auth Header Trust", tech: "Unsigned X-Tenant-ID", icon: "spaghetti", desc: "Accepts tenant and role claims directly from browser headers without Zero-Trust IdP verification.", risk: "Allows any caller to query another tenant's governed LakeHouse and RAG documents." },
      { name: "Unpinned :latest Model/Image", tech: "Floating Prod References", icon: "floppy", desc: "Deploys floating container and LLM aliases without digest pinning, SBOMs, or eval gates.", risk: "Causes silent accuracy regressions and breaks reproducible rollback during incidents." },
      { name: "Shadow Spreadsheet FinOps", tech: "Monthly Manual Billing CSV", icon: "sticky", desc: "Reviews GPU and cloud egress costs manually 30 days after the invoice arrives.", risk: "Fails to catch runaway agent loops or misrouted cross-region egress until budgets blow up." },
      { name: "Siloed Uncorrelated Logs", tech: "Local Disk Text Logs", icon: "tape", desc: "Keeps auth logs, AI prompt traces, and service metrics in isolated local files with no shared trace ID.", risk: "Makes cross-layer incident debugging and compliance audits nearly impossible." }
    ],
    edges: [
      { a: 0, b: 1, flow: "Identity Flow", proto: "OIDC JWT + ACL Claims", bi: true, inP: "Authenticated user + tenant claims", outP: "Authorized streamed response", desc: "Zero-Trust Gate authenticates callers for Guarded AI/API Gateway" },
      { a: 1, b: 2, flow: "Guarded Route", proto: "Sanitized gRPC + Trace", bi: true, inP: "PII-screened request + quota OK", outP: "Orchestrated service/LLM output", desc: "AI/API Gateway forwards clean requests into mTLS Service Mesh" },
      { a: 2, b: 3, flow: "Governed RAG/SQL", proto: "mTLS + ACL Pushdown", bi: true, inP: "Tenant-scoped SQL & vector query", outP: "Grounded chunks & ACID rows", desc: "Service Mesh queries Governed Iceberg + Vector Tier with ACL filters" },
      { a: 4, b: 2, flow: "GitOps Rollout", proto: "Signed OCI Reconcile", bi: false, inP: "Attested container & prompt SHA", outP: "Rolling pod health ACK", desc: "GitOps Release Guard reconciles signed services in Service Mesh" },
      { a: 4, b: 5, flow: "Pre-Cutover Verify", proto: "Contract + Chaos + Eval", bi: true, inP: "Staged release candidate", outP: "Resilience & faithfulness pass", desc: "GitOps Guard verifies releases through Contract, Chaos & AI Eval Lab" },
      { a: 6, b: 0, flow: "Signing Certs", proto: "HSM SAML/OIDC Keys", bi: false, inP: "Rotated IdP signing keys", outP: "Active cert lease ACK", desc: "KMS & Vault protects signing credentials for Zero-Trust SSO Gate" },
      { a: 6, b: 3, flow: "Envelope DEKs", proto: "FIPS 140-3 KMS Wrap", bi: true, inP: "Per-tenant storage DEK unwrap", outP: "Encrypted LakeHouse access", desc: "KMS & Vault manages envelope encryption keys for LakeHouse + RAG" },
      { a: 2, b: 7, flow: "Unified OTLP", proto: "Traces, SLO & AI Spans", bi: false, inP: "Latency, citations & token spans", outP: "Correlated observability store", desc: "Service Mesh streams traces and AI spans to OpenTelemetry Bus" },
      { a: 0, b: 7, flow: "Auth Audit", proto: "OCSF Identity Events", bi: false, inP: "Login grants, denies & trace ID", outP: "Correlated SIEM record", desc: "SSO Gate emits identity audit logs to OpenTelemetry Bus" },
      { a: 7, b: 4, flow: "SLO Feedback", proto: "Error-Budget Alert", bi: false, inP: "SLO burn / eval drop alert", outP: "Auto-rollback or halt trigger", desc: "OpenTelemetry Bus feeds automated rollback signals to GitOps Guard" },
      { a: 3, b: 8, flow: "Immutable DR", proto: "Encrypted Cross-Region", bi: false, inP: "Iceberg snapshots & vector index", outP: "Verified RPO receipt", desc: "LakeHouse + RAG replicates snapshots to Multi-Cloud DR Sync" },
      { a: 7, b: 9, flow: "Unit Economics", proto: "Token & Compute Tags", bi: false, inP: "Per-tenant tokens, CPU & egress", outP: "Cost-per-query margin report", desc: "OpenTelemetry Bus feeds attributed usage to FinOps Controller" }
    ]
  },
  {
    id: "mixed_global_ecommerce",
    disc: "Mixed",
    title: "Global FinOps Multi-Cloud E-Commerce Engine",
    brief: "Architect a peak-season global commerce platform uniting Edge CDN, PCI-isolated payment tokenization, saga order orchestration, inventory consistency, and real-time FinOps.",
    takeaways: [
      "Isolating PCI card tokenization into a dedicated vault keeps the rest of the commerce mesh out of heavy PCI scope.",
      "Edge caching absorbs 95% of catalog reads while idempotent inventory reservations prevent overselling under flash-sale bursts.",
      "Tracking cost-per-order in real time highlights inefficient autoscaling before Black Friday margins erode."
    ],
    nodes: [
      { role: "Global CDN/WAF", plane: "edge", col: 0, row: 1, name: "Global Edge CDN & Bot Shield", tech: "Anycast CDN + Inventory Bot WAF", icon: "cloud", protocol: "HTTP/3 + Edge Cache", desc: "Caches catalog/media globally and blocks scalper/credential-stuffing bots before hitting origin." },
      { role: "Checkout API", plane: "compute", col: 1.1, row: 1, name: "Idempotent Checkout Orchestrator", tech: "Saga Workflow + Rate Limiter", icon: "arch", protocol: "Idempotency-Key gRPC", desc: "Coordinates cart validation, inventory holds, and payment capture with guaranteed no-double-charge semantics." },
      { role: "Inventory DB", plane: "data", col: 2.2, row: 0.4, name: "Sharded Inventory Ledger", tech: "Optimistic-Lock Sharded SQL", icon: "db", protocol: "Atomic Reserve + TTL", desc: "Manages real-time SKU stock counts with short-lived reservation holds and zero oversell guarantees." },
      { role: "PCI Pay Vault", plane: "security", col: 2.2, row: 1.7, name: "PCI-DSS Payment Token Vault", tech: "Isolated HSM Tokenization + PSP", icon: "sec", protocol: "mTLS / PCI Token Exchange", desc: "Isolates raw PAN card data inside a hardened PCI boundary and routes tokenized captures to PSPs." },
      { role: "Catalog Search", plane: "data", col: 1.1, row: 0.1, name: "CQRS Search & Pricing Cache", tech: "OpenSearch + Redis Cluster", icon: "db", protocol: "Sub-20ms Faceted Query", desc: "Serves personalized search, pricing, and promotions without touching transactional checkout shards." },
      { role: "Order Event Bus", plane: "arch", col: 3.2, row: 1.0, name: "Fulfillment & Shipping Event Bus", tech: "Kafka / EventBridge + DLQ", icon: "hub", protocol: "Outbox Order Events", desc: "Fans out confirmed orders asynchronously to warehouse fulfillment, invoicing, and customer notifications." },
      { role: "Fraud Scorer", plane: "ai", col: 1.1, row: 2.2, name: "Real-Time Checkout Fraud ML", tech: "Online Feature + GBDT/Graph", icon: "ai", protocol: "Sub-40ms Risk Score", desc: "Scores device fingerprint, velocity, and billing anomalies synchronously before payment capture." },
      { role: "Load/Chaos Gate", plane: "test", col: 0.1, row: 2.2, name: "Flash-Sale Load & Chaos Suite", tech: "k6 Peak Replay + Chaos", icon: "test", protocol: "5x Peak Readiness Probe", desc: "Continuously validates flash-sale autoscaling, PSP fallback routing, and inventory contention." },
      { role: "Multi-Region DR", plane: "compute", col: 3.2, row: 0.1, name: "Active-Active Regional Failover", tech: "Global DNS + Replicated Shards", icon: "cloud", protocol: "Health-Checked Failover", desc: "Shifts checkout regions transparently if a primary cloud zone or PSP gateway degrades." },
      { role: "Order FinOps", plane: "obs", col: 3.2, row: 2.3, name: "Real-Time Order SLO & FinOps", tech: "OTel + Cost-Per-Order Board", icon: "obs", protocol: "Conversion + $/Order KPI", desc: "Correlates checkout conversion rate, PSP success %, p99 latency, and cloud unit cost per order." }
    ],
    antiPatterns: [
      { name: "Store Raw Card PAN in Order DB", tech: "Plaintext Credit Card Column", icon: "spaghetti", desc: "Saves raw customer credit card numbers directly inside the main Orders microservice database.", risk: "Pulls the entire engineering stack into severe PCI-DSS violation and catastrophic breach liability." },
      { name: "Check-Then-Update Stock Race", tech: "Non-Atomic SELECT + UPDATE", icon: "sticky", desc: "Reads SKU stock count in app memory then updates it in a separate non-locked query during flash sales.", risk: "Allows hundreds of concurrent buyers to purchase the last 5 units, causing mass cancellations." },
      { name: "Sync Warehouse Label on Checkout", tech: "Blocking Carrier API Call", icon: "rotary", desc: "Blocks the user's checkout button waiting on third-party shipping carrier label APIs and PDF generation.", risk: "Crashes checkout conversion whenever a shipping partner slows down or times out." },
      { name: "Uncached Origin Catalog Reads", tech: "Hit Primary SQL per Page View", icon: "floppy", desc: "Queries the transactional checkout database directly for every anonymous product page browse.", risk: "Browse traffic saturates DB CPU and starves paying customers at checkout." }
    ],
    edges: [
      { a: 0, b: 1, flow: "Checkout Ingress", proto: "HTTP/3 -> Idempotent API", bi: true, inP: "Bot-screened checkout + dedup key", outP: "Order confirmation + status", desc: "Global CDN/WAF forwards clean checkout commands to Checkout Orchestrator" },
      { a: 1, b: 2, flow: "Atomic Reserve", proto: "Optimistic Lock + TTL", bi: true, inP: "SKU reserve hold + order ID", outP: "Reserved lease or out-of-stock", desc: "Checkout Orchestrator reserves stock atomically in Inventory Ledger" },
      { a: 1, b: 3, flow: "Tokenized Capture", proto: "mTLS / PCI Token", bi: true, inP: "Payment token + amount + key", outP: "PSP capture receipt / decline", desc: "Checkout Orchestrator executes card capture via isolated PCI Pay Vault" },
      { a: 0, b: 4, flow: "Catalog Browse", proto: "Edge -> Search Cache", bi: true, inP: "Faceted product search query", outP: "Sub-20ms cached catalog JSON", desc: "Global CDN routes high-volume catalog reads to Search & Pricing Cache" },
      { a: 1, b: 5, flow: "Order Confirmed", proto: "Transactional Outbox", bi: false, inP: "Paid OrderConfirmed event", outP: "Durable fulfillment queue ACK", desc: "Checkout Orchestrator publishes confirmed orders to Fulfillment Event Bus" },
      { a: 1, b: 6, flow: "Risk Pre-Check", proto: "Sub-40ms ML gRPC", bi: true, inP: "Cart, device & velocity features", outP: "Approve / 3DS step-up / block", desc: "Checkout Orchestrator scores transaction risk via Real-Time Fraud ML" },
      { a: 7, b: 0, flow: "Peak Verification", proto: "5x Flash-Sale Replay", bi: false, inP: "Synthetic flash-sale burst", outP: "Edge & origin SLA score", desc: "Flash-Sale Load Suite continuously stress-tests Global CDN & Checkout path" },
      { a: 2, b: 8, flow: "Regional State Sync", proto: "Cross-Region WAL", bi: true, inP: "Replicated shard checkpoints", outP: "Warm failover readiness", desc: "Inventory Ledger synchronizes state with Active-Active Regional Failover" },
      { a: 5, b: 9, flow: "Commerce Telemetry", proto: "OTLP + FinOps Tags", bi: false, inP: "Order volume, latency & spend", outP: "Conversion & cost-per-order KPI", desc: "Fulfillment Event Bus & checkout traces feed Real-Time Order FinOps" },
      { a: 3, b: 9, flow: "PSP Health Metrics", proto: "Auth Rate Telemetry", bi: false, inP: "PSP approval % & decline codes", outP: "Payment SLO alert status", desc: "PCI Pay Vault emits non-sensitive PSP approval metrics to Order FinOps" }
    ]
  },
  {
    id: "mixed_realtime_fraud_core",
    disc: "Mixed",
    title: "Real-Time Financial Fraud Graph & Active-Active Core",
    brief: "Process high-frequency payment authorizations under 50ms by uniting zero-trust mTLS, streaming feature enrichment, graph ring scoring, double-entry ledgers, and immutable compliance audit.",
    takeaways: [
      "Combining fast online velocity features with multi-hop graph scores catches coordinated fraud rings before funds leave.",
      "Append-only double-entry ledgers make financial reconciliation provably exact and tamper-evident.",
      "Strict mTLS + immutable regulatory trails satisfy real-time banking compliance without sacrificing p99 latency."
    ],
    nodes: [
      { role: "Payment Gateway", plane: "edge", col: 0, row: 1, name: "mTLS ISO-20022 Payment GW", tech: "Envoy + Schema + Rate Guard", icon: "sec", protocol: "mTLS / ISO-20022 / gRPC", desc: "Authenticates partner banks and terminals via mutual TLS and enforces idempotent payment keys." },
      { role: "Decision Engine", plane: "ai", col: 1.1, row: 1, name: "Sub-50ms Fraud Decision Engine", tech: "Rules + Low-Latency ML Scorer", icon: "ai", protocol: "gRPC Parallel Fan-Out", desc: "Combines deterministic compliance rules with real-time ML & graph risk scores within strict timeout budgets." },
      { role: "Stream Features", plane: "data", col: 1.1, row: 0.1, name: "Flink Velocity Feature Store", tech: "Kafka + Flink + Redis KV", icon: "db", protocol: "Sliding-Window KV (<5ms)", desc: "Maintains real-time card, device, and merchant velocity counters across 1m, 1h, and 24h windows." },
      { role: "Double-Entry DB", plane: "data", col: 2.3, row: 1.1, name: "Append-Only Double-Entry Ledger", tech: "Spanner / CockroachDB / TigerBeetle", icon: "db", protocol: "Serializable ACID Ledger", desc: "Records balanced debit/credit journal entries with serializable isolation and zero silent overwrites." },
      { role: "Fraud Graph", plane: "data", col: 2.3, row: 0.1, name: "Real-Time Entity Fraud Graph", tech: "Property Graph Cluster", icon: "db", protocol: "Multi-Hop Ring Lookup", desc: "Detects shared mule accounts, synthetic identities, and compromised devices across multi-hop links." },
      { role: "Sanctions Check", plane: "security", col: 1.1, row: 2.2, name: "AML & Sanctions Screening Tier", tech: "OFAC / PEP Fuzzy Matcher", icon: "sec", protocol: "Deterministic Audit Check", desc: "Screens counterparties in real time against sanctions lists with explainable audit match codes." },
      { role: "Settlement Bus", plane: "arch", col: 3.3, row: 0.6, name: "Clearing & Settlement Event Bus", tech: "Kafka + Outbox + ISO Rails", icon: "hub", protocol: "Exactly-Once Settlement", desc: "Dispatches cleared ledger commits to FedNow/SEPA/card network settlement rails asynchronously." },
      { role: "Compliance Vault", plane: "obs", col: 3.3, row: 1.8, name: "WORM Regulatory Audit Ledger", tech: "Immutable 7-Year Compliance Log", icon: "obs", protocol: "Cryptographic Hash Chain", desc: "Preserves tamper-evident decision explanations, model versions, and ledger proofs for regulators." },
      { role: "Chaos Failover", plane: "test", col: 0.1, row: 2.2, name: "Active-Active Failover Verifier", tech: "Continuous Multi-Region Drill", icon: "test", protocol: "Automated RPO=0 Proof", desc: "Continuously tests regional quorum failover and ledger consistency under simulated network partitions." },
      { role: "KMS Signer", plane: "security", col: 2.3, row: 2.4, name: "HSM Transaction Signer & KMS", tech: "FIPS 140-3 Hardware Signer", icon: "sec", protocol: "Signed Ledger Receipts", desc: "Cryptographically signs cleared ledger batches and protects customer account encryption keys." }
    ],
    antiPatterns: [
      { name: "Mutable Balance Float Column", tech: "UPDATE acct SET bal = bal - x", icon: "spaghetti", desc: "Stores account balances as mutable floating-point numbers overwritten in place without journal rows.", risk: "Introduces IEEE-754 rounding errors, race conditions, and impossible financial audit reconciliation." },
      { name: "Post-Settlement Batch Fraud", tech: "Next-Day Fraud CSV Review", icon: "tape", desc: "Approves instant real-time payments blindly and only runs fraud analytics the following morning.", risk: "Instant irreversible rails (FedNow/SEPA) lose stolen funds permanently within seconds." },
      { name: "Unbounded ML Timeout Blocking", tech: "No Fallback on Slow Scorer", icon: "rotary", desc: "Waits 30 seconds for a stalled external AI service during payment authorization with no circuit breaker.", risk: "Freezes the entire payment switch and causes mass merchant terminal timeouts." },
      { name: "Unsigned Editable Audit Table", tech: "Mutable SQL Log Table", icon: "sticky", desc: "Logs regulatory sanctions and fraud overrides in a standard writable database table without hash chaining.", risk: "Fails banking compliance audits due to lack of tamper-evidence and non-repudiation." }
    ],
    edges: [
      { a: 0, b: 1, flow: "Auth Request", proto: "mTLS / Idempotent gRPC", bi: true, inP: "ISO-20022 payment auth + key", outP: "Approve / decline + reason code", desc: "Payment Gateway sends authenticated requests to Fraud Decision Engine" },
      { a: 1, b: 2, flow: "Velocity Lookup", proto: "Sub-5ms Online KV", bi: true, inP: "Card, account & device keys", outP: "Sliding-window velocity vector", desc: "Decision Engine reads real-time counters from Velocity Feature Store" },
      { a: 1, b: 3, flow: "Ledger Commit", proto: "Serializable Debit/Credit", bi: true, inP: "Approved balanced journal entry", outP: "Committed tx ID + sequence", desc: "Decision Engine commits approved transfers to Double-Entry Ledger" },
      { a: 1, b: 4, flow: "Ring Traversal", proto: "Sub-15ms Graph Query", bi: true, inP: "Account-device-beneficiary hop", outP: "Fraud ring cluster risk score", desc: "Decision Engine queries Real-Time Entity Fraud Graph for mule rings" },
      { a: 1, b: 5, flow: "AML Screening", proto: "Sanctions Fuzzy Check", bi: true, inP: "Originator & beneficiary parties", outP: "Clear / hold + audit match ID", desc: "Decision Engine enforces mandatory checks via AML & Sanctions Tier" },
      { a: 3, b: 6, flow: "Settlement Emit", proto: "Outbox ISO Rail Event", bi: false, inP: "Committed clearing instruction", outP: "Rail dispatch ACK", desc: "Double-Entry Ledger emits cleared transfers to Settlement Event Bus" },
      { a: 3, b: 7, flow: "Immutable Proof", proto: "Hash-Chained WORM Log", bi: false, inP: "Signed ledger & decision proof", outP: "7-year compliance receipt", desc: "Double-Entry Ledger archives tamper-evident proofs in Compliance Vault" },
      { a: 1, b: 7, flow: "Decision Audit", proto: "Explainable Risk Log", bi: false, inP: "Rule/ML score, model ver & AML", outP: "Audited decision record", desc: "Decision Engine logs explainable risk verdicts to Compliance Vault" },
      { a: 8, b: 3, flow: "RPO=0 Drill", proto: "Partition & Failover Test", bi: true, inP: "Simulated region partition probe", outP: "Verified zero-loss quorum ACK", desc: "Failover Verifier continuously proves RPO=0 on Double-Entry Ledger" },
      { a: 9, b: 3, flow: "HSM Signing", proto: "FIPS 140-3 Receipt Sig", bi: true, inP: "Ledger batch merkle root", outP: "Hardware-signed attestation", desc: "HSM Transaction Signer signs ledger commits for non-repudiation" }
    ]
  }
];

window.ROYAL_SCENARIO_CONTEXTS = [
  { vertical: "Global FinTech Payments", sla: "99.995% SLA", target: "p99 < 45ms", reg: "PCI-DSS / SOC2" },
  { vertical: "Healthcare Clinical Cloud", sla: "99.99% SLA", target: "RPO < 30s", reg: "HIPAA / HITRUST" },
  { vertical: "Global E-Commerce Peak", sla: "99.99% SLA", target: "5x Flash Burst", reg: "GDPR / PCI" },
  { vertical: "Enterprise B2B SaaS", sla: "99.95% SLA", target: "Strict Tenant Isolation", reg: "SOC2 Type II" },
  { vertical: "Autonomous Fleet Telemetry", sla: "99.99% SLA", target: "1M Events/sec", reg: "ISO 26262 / UN R155" },
  { vertical: "Sovereign GovCloud Core", sla: "99.99% SLA", target: "Data Residency", reg: "FedRAMP High" },
  { vertical: "Global Media & Gaming", sla: "99.95% SLA", target: "p99 < 30ms Edge", reg: "COPPA / GDPR" },
  { vertical: "Telecom 5G Core Network", sla: "99.999% SLA", target: "Sub-10ms Edge", reg: "ISO 27001" }
];
