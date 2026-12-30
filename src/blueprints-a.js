window.ROYAL_BLUEPRINTS_A = [
  // ==================== CLOUD (3 BLUEPRINTS) ====================
  {
    id: "cloud_multi_region",
    disc: "Cloud",
    title: "Multi-Region Active-Active Failover",
    brief: "Route global user traffic across multi-region cloud VPCs with health-checked failover, private east-west transit, and immutable disaster recovery.",
    takeaways: [
      "Global DNS steering paired with regional L7 ingress eliminates single-region blast radius.",
      "Centralized transit backbones keep east-west replication traffic off the public internet.",
      "Immutable cross-region vaults plus automated policy guardrails protect RPO/RTO targets."
    ],
    nodes: [
      { role: "Edge DNS", plane: "edge", col: 0, row: 1, name: "Global DNS Steering", tech: "Route 53 / Traffic Manager / Cloud DNS", icon: "cloud", protocol: "DNS / Anycast Health Probes", desc: "Latency-based and weighted global DNS steering with continuous synthetic health checks and deterministic failover." },
      { role: "Primary VPC", plane: "compute", col: 2, row: 0.4, name: "Primary Region Multi-AZ VPC", tech: "AWS VPC / Private Subnets + NAT", icon: "cloud", protocol: "HTTPS / gRPC / VPC Flow", desc: "Segmented primary region network fabric spanning three availability zones with private app subnets and strict route tables." },
      { role: "Secondary VPC", plane: "compute", col: 2, row: 1.6, name: "Secondary Region Failover VPC", tech: "Azure VNet / Active-Active Region", icon: "cloud", protocol: "HTTPS / gRPC / Peering", desc: "Warm active-active secondary cloud region sized to absorb 100% regional failover without cold-start degradation." },
      { role: "Transit Hub", plane: "arch", col: 1.5, row: 2.3, name: "Cloud Transit Gateway Hub", tech: "AWS TGW / Azure vWAN / Cloud Router", icon: "hub", protocol: "BGP / IPSec / Private Backbone", desc: "Centralized L3 transit backbone interconnecting regional VPCs and enforcing inspection routing without full-mesh sprawl." },
      { role: "Global Ingress", plane: "edge", col: 1, row: 1, name: "Global L7 Edge Ingress & WAF", tech: "CloudFront / Front Door / Envoy", icon: "sec", protocol: "TLS 1.3 / HTTP/3 / OWASP WAF", desc: "Anycast TLS-terminating L7 proxy enforcing WAF signatures, DDoS absorption, rate limits, and weighted regional origins." },
      { role: "Hybrid Link", plane: "edge", col: 0.4, row: 2.3, name: "Private Dedicated Interconnect", tech: "Direct Connect / ExpressRoute", icon: "hub", protocol: "L2/L3 Fiber / eBGP", desc: "Dedicated low-jitter private fiber circuit bridging enterprise data centers directly into the cloud transit backbone." },
      { role: "DR Vault", plane: "data", col: 3, row: 0.4, name: "Cross-Region Immutable DR Vault", tech: "S3 Object Lock / Azure Immutable Vault", icon: "db", protocol: "Async WAL / S3 CRR + KMS", desc: "WORM-locked cross-region backup and snapshot vault guaranteeing ransomware-resistant recovery points." },
      { role: "Policy Guard", plane: "security", col: 3, row: 1.6, name: "Cloud Policy Guardrail Engine", tech: "AWS SCP / Azure Policy / OPA", icon: "sec", protocol: "Org Control API / IaC Gate", desc: "Preventative organization policies blocking public storage ACLs, unapproved regions, and unencrypted volumes." },
      { role: "GCP Spoke", plane: "compute", col: 2.4, row: 2.5, name: "Sovereign GCP Analytics VPC", tech: "GCP Shared VPC / GKE Private", icon: "cloud", protocol: "Private Service Connect / BGP", desc: "Cross-project GCP workload spoke peered over private interconnect for regulated data and GKE compute." },
      { role: "FinOps Meter", plane: "obs", col: 3.1, row: 2.5, name: "FinOps Cost & Egress Collector", tech: "CUR / FOCUS Billing Telemetry", icon: "obs", protocol: "OpenCost / Billing Export", desc: "Tag-driven telemetry pipeline attributing compute, storage, and inter-region egress spend per business unit." }
    ],
    antiPatterns: [
      { name: "Public 0.0.0.0/0 NAT Hairpin", tech: "Ad-hoc Public IPs + Open SG", icon: "spaghetti", desc: "Routes internal region-to-region database and service traffic across public internet IPs with permissive security groups.", risk: "Exposes east-west traffic to internet interception, spikes egress bills, and causes asymmetric routing drops." },
      { name: "Manual DNS Failover Runbook", tech: "Static A-Records + High TTL", icon: "sticky", desc: "Relies on an on-call engineer manually editing 24-hour TTL DNS records after a region outage is reported.", risk: "Violates RTO SLAs by hours due to DNS caching and human response lag during regional failures." },
      { name: "Single-AZ Monolith Subnet", tech: "Flat Public Subnet", icon: "floppy", desc: "Places load balancers, application nodes, and primary databases in one flat public subnet within a single availability zone.", risk: "A single zone power or switch fault takes down the entire platform and removes network segmentation." },
      { name: "Unencrypted Cross-Region Copy", tech: "Plaintext Cron Rsync", icon: "tape", desc: "Copies production snapshots nightly over unencrypted shell scripts without object-lock immutability or checksum verification.", risk: "Vulnerable to ransomware deletion, man-in-the-middle tampering, and silent backup corruption." }
    ],
    edges: [
      { a: 0, b: 1, unless: 4, flow: "DNS Failover", proto: "DNS / Health Check", bi: false, inP: "Client DNS lookup + latency score", outP: "Healthy Primary VPC endpoint", desc: "Steers global users directly to Primary VPC when L7 Edge Ingress is not provisioned" },
      { a: 0, b: 2, unless: 4, flow: "DNS Failover", proto: "DNS / Health Check", bi: false, inP: "Client DNS lookup + failover weight", outP: "Healthy Secondary VPC endpoint", desc: "Steers global users directly to Secondary VPC on primary health check failure" },
      { a: 0, b: 4, flow: "Anycast Steering", proto: "DNS / Anycast", bi: false, inP: "Global DNS query + geo-proximity", outP: "Nearest Global L7 Edge PoP", desc: "Resolves client domains to Global L7 Edge Ingress PoPs" },
      { a: 4, b: 1, flow: "L7 Origin Route", proto: "TLS 1.3 / HTTP/2", bi: false, inP: "WAF-filtered request + trace headers", outP: "Primary region HTTP response", desc: "Routes inspected L7 traffic to Primary Multi-AZ VPC" },
      { a: 4, b: 2, flow: "L7 Origin Route", proto: "TLS 1.3 / HTTP/2", bi: false, inP: "WAF-filtered failover traffic", outP: "Secondary region HTTP response", desc: "Shifts L7 traffic seamlessly to Secondary VPC during spikes or failover" },
      { a: 3, b: 1, flow: "Transit Mesh", proto: "BGP / Private Backbone", bi: true, inP: "Private RFC1918 routes + east-west traffic", outP: "Primary VPC route ACK + state", desc: "Interconnects Primary VPC privately via Cloud Transit Gateway" },
      { a: 3, b: 2, flow: "Transit Mesh", proto: "BGP / Private Backbone", bi: true, inP: "Cross-region replication & service calls", outP: "Secondary VPC route ACK", desc: "Interconnects Secondary VPC privately via Cloud Transit Gateway" },
      { a: 5, b: 3, flow: "Hybrid Interconnect", proto: "eBGP / Dedicated Fiber", bi: true, inP: "On-prem enterprise prefixes + payloads", outP: "Low-jitter cloud private response", desc: "Terminates dedicated on-prem fiber circuit at Transit Gateway Hub" },
      { a: 1, b: 6, flow: "DR Replication", proto: "Encrypted CRR / WAL", bi: false, inP: "KMS-encrypted incremental snapshots", outP: "WORM immutable retention receipt", desc: "Replicates primary state continuously into Cross-Region DR Vault" },
      { a: 7, b: 1, flow: "Policy Enforcement", proto: "SCP / Control Plane", bi: false, inP: "Compliance guardrails & deny rules", outP: "Admission allow / violation audit", desc: "Enforces region, encryption, and network guardrails on Primary VPC" },
      { a: 7, b: 6, flow: "Vault Lock Policy", proto: "Retention Guardrail", bi: false, inP: "WORM immutability & key policy", outP: "Compliance attestation status", desc: "Prevents deletion or unencrypted access on Cross-Region DR Vault" },
      { a: 3, b: 8, flow: "Multi-Cloud Peering", proto: "HA VPN / Interconnect", bi: true, inP: "BGP shared prefixes + analytics queries", outP: "GCP GKE private response", desc: "Peers Sovereign GCP Spoke privately into the Transit Hub" },
      { a: 3, b: 9, flow: "Egress Telemetry", proto: "Flow Logs / FOCUS", bi: false, inP: "Tagged transit flow bytes & NAT usage", outP: "Attributed inter-region cost record", desc: "Streams transit egress telemetry to FinOps Cost Collector" }
    ]
  },
  {
    id: "cloud_landing_zone",
    disc: "Cloud",
    title: "Enterprise Hub-and-Spoke Landing Zone",
    brief: "Establish a governed cloud landing zone with centralized network inspection, shared identity, private service endpoints, and automated workload vending.",
    takeaways: [
      "Centralizing egress firewall inspection in a hub prevents shadow internet paths across dozens of spoke accounts.",
      "Private service endpoints eliminate NAT data-processing overhead and keep SaaS/storage calls inside the provider backbone.",
      "Account vending paired with org-level guardrails makes secure-by-default environments repeatable."
    ],
    nodes: [
      { role: "Inspection Hub", plane: "security", col: 1, row: 1, name: "Central Network Firewall Hub", tech: "AWS Network Firewall / Azure Firewall", icon: "sec", protocol: "Stateful L4/L7 IDS/IPS", desc: "Dedicated inspection VPC scrubbing north-south egress and east-west spoke traffic with FQDN allowlists and IPS rules." },
      { role: "Transit Router", plane: "arch", col: 1, row: 2.1, name: "Hub-Spoke Transit Router", tech: "Transit Gateway / Azure vWAN", icon: "hub", protocol: "BGP / Route Domain Isolation", desc: "Enforces route-table isolation so production and non-production spokes can only talk through the Inspection Hub." },
      { role: "Prod Spoke", plane: "compute", col: 2.2, row: 0.5, name: "Production Workload Spoke", tech: "Isolated Cloud Account / Sub", icon: "cloud", protocol: "Private Subnet / mTLS", desc: "Dedicated production account hosting customer-facing workloads with zero direct internet gateway attachment." },
      { role: "Data Spoke", plane: "data", col: 2.2, row: 1.7, name: "Regulated Data Platform Spoke", tech: "Isolated Data Account / VPC", icon: "db", protocol: "PrivateLink / KMS TLS", desc: "High-trust data account storing encrypted analytical and transactional stores reachable strictly via private endpoints." },
      { role: "Egress Proxy", plane: "edge", col: 0, row: 1, name: "Managed NAT & Egress Gateway", tech: "Multi-AZ NAT GW / Squid Proxy", icon: "cloud", protocol: "HTTPS / Static Allowlist IPs", desc: "Centralized outbound internet egress providing audited static IPs for partner webhooks and package registries." },
      { role: "Private Endpoint", plane: "arch", col: 3.1, row: 1.1, name: "PrivateLink Service Broker", tech: "AWS PrivateLink / Private Endpoint", icon: "hub", protocol: "Provider Backbone ENI", desc: "Exposes managed storage, queues, and KMS APIs directly inside spoke VPCs without traversing public IPs." },
      { role: "Account Vending", plane: "cicd", col: 0.1, row: 2.2, name: "IaC Account Vending Factory", tech: "Control Tower / Terraform AFT", icon: "cicd", protocol: "GitOps / Org API", desc: "Automates provisioning of new spoke accounts with pre-baked VPCs, IAM boundaries, logging, and budget alerts." },
      { role: "Shared Identity", plane: "security", col: 2.1, row: 2.6, name: "Federated Cloud IAM Identity", tech: "IAM Identity Center / Entra ID", icon: "sec", protocol: "SAML 2.0 / OIDC STS", desc: "Issues short-lived role assumptions across hub and spoke accounts with least-privilege permission sets." },
      { role: "Log Archive", plane: "obs", col: 3.1, row: 2.2, name: "Central Security Log Archive", tech: "Immutable Audit Account / SIEM", icon: "obs", protocol: "CloudTrail / Flow Log Stream", desc: "Write-once audit account aggregating API trails, DNS query logs, and firewall alerts across the organization." },
      { role: "DNS Resolver", plane: "edge", col: 1.1, row: 0.1, name: "Central Private DNS Resolver", tech: "Route 53 Resolver / Private DNS", icon: "cloud", protocol: "DNS / Forwarding Rules", desc: "Resolves split-horizon private zones consistently across all spokes and hybrid on-premises resolvers." }
    ],
    antiPatterns: [
      { name: "Shared Root Account Sprawl", tech: "Single Prod/Dev Account", icon: "spaghetti", desc: "Deploys sandbox experiments, staging apps, and production databases inside one shared cloud account.", risk: "Eliminates blast-radius isolation, hits shared service quotas, and exposes production data to dev roles." },
      { name: "Direct Spoke Internet Gateways", tech: "Per-Subnet Public IGW", icon: "sticky", desc: "Attaches an unmonitored internet gateway to every workload VPC so teams can bypass corporate egress inspection.", risk: "Creates unlogged data exfiltration paths and defeats centralized FQDN/IPS firewall controls." },
      { name: "Full-Mesh Peering Spaghetti", tech: "N*(N-1)/2 Manual Peering", icon: "rotary", desc: "Manually creates point-to-point VPC peering links between every pair of accounts as the org scales.", risk: "Explodes route-table complexity, lacks transitive routing, and cannot enforce central traffic inspection." },
      { name: "Static Long-Lived IAM Keys", tech: "CSV Access Keys in CI", icon: "floppy", desc: "Distributes permanent IAM user access keys to developers and build scripts instead of federated short-lived STS tokens.", risk: "Leaked static keys grant persistent account compromise with poor attribution and painful rotation." }
    ],
    edges: [
      { a: 1, b: 0, flow: "Inspection Hairpin", proto: "Stateful IDS/IPS", bi: true, inP: "Spoke east-west & egress packets", outP: "Inspected allow/drop decision", desc: "Routes inter-spoke and outbound traffic through Central Network Firewall Hub" },
      { a: 1, b: 2, flow: "Spoke Attachment", proto: "BGP / Private Route", bi: true, inP: "Authorized workload traffic", outP: "Prod Spoke responses", desc: "Connects Production Workload Spoke into Transit Router" },
      { a: 1, b: 3, flow: "Data Isolation", proto: "BGP / Isolated RTB", bi: true, inP: "Inspected data plane queries", outP: "Regulated Data Spoke responses", desc: "Connects Regulated Data Spoke via isolated transit route table" },
      { a: 0, b: 4, flow: "Audited Egress", proto: "TLS / FQDN Allowlist", bi: true, inP: "Allowed outbound HTTPS calls", outP: "Partner API responses via NAT", desc: "Forwards approved outbound traffic from Firewall Hub to Managed NAT Egress" },
      { a: 2, b: 5, flow: "Private Service Call", proto: "PrivateLink ENI", bi: true, inP: "Private API call to KMS/Object Store", outP: "Backbone-routed response", desc: "Prod Spoke consumes managed cloud APIs via PrivateLink without NAT" },
      { a: 5, b: 3, flow: "Private Data Access", proto: "PrivateLink / TLS", bi: true, inP: "Scoped private data query", outP: "Encrypted dataset slice", desc: "Exposes Data Spoke services securely via PrivateLink Service Broker" },
      { a: 6, b: 1, flow: "Spoke Provisioning", proto: "Terraform / Org API", bi: false, inP: "Automated spoke VPC & TGW attachment", outP: "Compliant spoke registration", desc: "Account Vending Factory registers new spokes onto Transit Router" },
      { a: 7, b: 2, flow: "STS Federation", proto: "OIDC / Short-Lived STS", bi: false, inP: "Scoped IAM role assumption token", outP: "Audited session grant", desc: "Federated Identity vends least-privilege temporary credentials to Prod Spoke" },
      { a: 0, b: 8, flow: "Firewall Audit", proto: "JSON Flow / Alert Stream", bi: false, inP: "IPS alerts & allowed/blocked flows", outP: "WORM audit archive write", desc: "Firewall Hub streams inspection logs to Central Security Log Archive" },
      { a: 2, b: 9, flow: "Split-Horizon DNS", proto: "Private DNS Query", bi: true, inP: "Internal service FQDN lookup", outP: "PrivateLink / RFC1918 IP", desc: "Prod Spoke resolves internal private zones through Central DNS Resolver" }
    ]
  },
  {
    id: "cloud_edge_serverless",
    disc: "Cloud",
    title: "Global Edge CDN & Serverless Event Mesh",
    brief: "Deliver ultra-low-latency global experiences by combining Edge CDN compute, serverless API orchestration, async queues, and globally replicated state.",
    takeaways: [
      "Edge compute handles auth token validation, personalization, and caching milliseconds from the user.",
      "Decoupling bursty HTTP writes behind durable queues protects serverless databases from connection storms.",
      "Idempotent dead-letter replay turns transient downstream outages into zero-data-loss recoveries."
    ],
    nodes: [
      { role: "Edge CDN", plane: "edge", col: 0, row: 1, name: "Global Edge CDN & Workers", tech: "CloudFront Functions / Cloudflare Workers", icon: "cloud", protocol: "HTTP/3 / Edge Cache", desc: "Caches static assets and executes sub-millisecond JWT validation, A/B routing, and geo-headers at 300+ edge PoPs." },
      { role: "API Gateway", plane: "edge", col: 1, row: 1, name: "Managed Serverless API Gateway", tech: "AWS API GW / Azure APIM", icon: "hub", protocol: "REST / HTTP/2 / Throttling", desc: "Enforces schema validation, per-tenant burst quotas, usage plans, and request transformations." },
      { role: "Compute Fn", plane: "compute", col: 2, row: 0.6, name: "Stateless Serverless Functions", tech: "AWS Lambda / Cloud Run", icon: "cloud", protocol: "Event JSON / Auto-Scale", desc: "Ephemeral event-driven compute scaling from zero to thousands of concurrent executions on demand." },
      { role: "Global KV DB", plane: "data", col: 3, row: 0.6, name: "Multi-Region NoSQL Global Table", tech: "DynamoDB Global / Cosmos DB", icon: "db", protocol: "Single-Digit ms HTTP/2", desc: "Serverless multi-region key-value/document store offering active-active writes and automatic partitioning." },
      { role: "Event Queue", plane: "arch", col: 2, row: 1.8, name: "Durable Message Queue & DLQ", tech: "SQS FIFO / Pub/Sub + DLQ", icon: "hub", protocol: "At-Least-Once / Idempotency Key", desc: "Buffers spiky writes and async workflows with visibility timeouts and dead-letter redrive policies." },
      { role: "Async Worker", plane: "compute", col: 3, row: 1.8, name: "Idempotent Background Consumer", tech: "Lambda Consumer / Cloud Run Job", icon: "cloud", protocol: "Batch Poll / Dedup Token", desc: "Processes queued fulfillment, notifications, and billing updates at controlled concurrency." },
      { role: "Object Store", plane: "data", col: 0.8, row: 2.2, name: "Static & Media Object Origin", tech: "S3 / GCS + Signed URLs", icon: "db", protocol: "HTTPS / Origin Access Control", desc: "Private object bucket serving immutable hashed frontend bundles and media assets strictly through the CDN." },
      { role: "Auth Authorizer", plane: "security", col: 1, row: 0.1, name: "OIDC Edge Token Authorizer", tech: "Cognito / Auth0 / JWKS Cache", icon: "sec", protocol: "JWT / OAuth 2.1", desc: "Verifies user tokens via cached JWKS keys and injects tenant claims without round-tripping per call." },
      { role: "Event Bus", plane: "arch", col: 2.1, row: 2.6, name: "Serverless EventBridge Router", tech: "EventBridge / Eventarc", icon: "hub", protocol: "CloudEvents JSON", desc: "Content-based event router fanning out domain events to analytics, audit, and partner webhooks." },
      { role: "SLO Monitor", plane: "obs", col: 3.1, row: 2.6, name: "Serverless Cold-Start & Trace APM", tech: "OpenTelemetry / X-Ray", icon: "obs", protocol: "OTLP Spans & Metrics", desc: "Tracks p99 tail latency, concurrency throttles, DLQ depth, and invocation cost per endpoint." }
    ],
    antiPatterns: [
      { name: "Direct Client-to-DB Credentials", tech: "Browser SDK + Admin Key", icon: "sticky", desc: "Connects mobile/web clients directly to the primary database using embedded API secrets to skip the API layer.", risk: "Allows trivial credential extraction, bypasses rate limiting, and exposes entire tenant tables." },
      { name: "Unbounded Sync Lambda Chain", tech: "Lambda A -> Lambda B -> C", icon: "spaghetti", desc: "Chains five synchronous serverless functions waiting on each other over HTTP for every user checkout.", risk: "Multiplies cold-start tail latency, bills double for idle waiting time, and causes cascading timeouts." },
      { name: "Public Writable Origin Bucket", tech: "S3 Public Read/Write ACL", icon: "floppy", desc: "Leaves the static media bucket publicly accessible and writable to avoid configuring CDN origin access.", risk: "Enables hostile file hosting, defacement, and runaway bandwidth billing attacks." },
      { name: "No-DLQ Fire-and-Forget Loop", tech: "Drop Failed Events", icon: "fax", desc: "Silently discards async worker exceptions after one attempt without dead-letter queues or retry backoff.", risk: "Causes silent order loss and irreversible state divergence during brief downstream hiccups." }
    ],
    edges: [
      { a: 0, b: 1, flow: "Dynamic API Route", proto: "HTTP/3 -> HTTPS", bi: false, inP: "Dynamic request + geo/auth headers", outP: "JSON API response + cache TTL", desc: "Edge CDN forwards uncached dynamic requests to Serverless API Gateway" },
      { a: 1, b: 2, flow: "Sync Invoke", proto: "Validated HTTP Event", bi: false, inP: "Schema-checked request + tenant ID", outP: "Computed payload + status code", desc: "API Gateway invokes Stateless Serverless Functions" },
      { a: 2, b: 3, flow: "State Read/Write", proto: "HTTPS / Partition Key", bi: true, inP: "Idempotent Get/PutItem request", outP: "Single-digit ms document + version", desc: "Serverless Functions read/write Multi-Region NoSQL Global Table" },
      { a: 2, b: 4, flow: "Async Enqueue", proto: "FIFO Message + Dedup ID", bi: false, inP: "Order/task event payload", outP: "Durable message receipt ACK", desc: "Functions offload heavy work to Durable Message Queue to keep API latency low" },
      { a: 4, b: 5, flow: "Batch Consume", proto: "Controlled Concurrency Poll", bi: false, inP: "Micro-batch messages", outP: "Processed ACK or DLQ route", desc: "Idempotent Background Consumer drains Durable Message Queue safely" },
      { a: 5, b: 3, flow: "Async State Commit", proto: "Conditional Update", bi: false, inP: "Idempotent status update", outP: "Committed version ACK", desc: "Background Consumer persists final state into Global NoSQL Table" },
      { a: 0, b: 6, flow: "Static Origin Pull", proto: "Signed Origin Access", bi: false, inP: "Cache-miss GET for media/bundle", outP: "Immutable asset + ETag", desc: "Edge CDN fetches static bundles privately from Object Origin" },
      { a: 1, b: 7, flow: "JWT Validation", proto: "OAuth 2.1 / JWKS", bi: true, inP: "Bearer token + route scope", outP: "Allow policy + principal context", desc: "API Gateway authenticates callers via OIDC Token Authorizer" },
      { a: 5, b: 8, flow: "Domain Event Fanout", proto: "CloudEvents JSON", bi: false, inP: "Completed business event", outP: "Matched rule delivery ACK", desc: "Background Consumer publishes domain events to EventBridge Router" },
      { a: 2, b: 9, flow: "Trace & Cold-Start", proto: "OTLP / X-Ray", bi: false, inP: "Invocation span, p99 & error tags", outP: "SLO burn dashboard update", desc: "Serverless Functions emit distributed traces to APM Monitor" }
    ]
  },

  // ==================== AI & ML (3 BLUEPRINTS) ====================
  {
    id: "ai_enterprise_rag",
    disc: "AI",
    title: "Enterprise RAG & LLM Guardrail Pipeline",
    brief: "Build a grounded enterprise RAG architecture with PII/prompt-injection guardrails, hybrid semantic retrieval, model routing, and citation auditing.",
    takeaways: [
      "Pre- and post-inference guardrails stop prompt injections, PII leaks, and toxic outputs before reaching models or users.",
      "Hybrid retrieval (dense vectors + BM25 + ACL metadata filtering) prevents unauthorized cross-tenant document grounding.",
      "Semantic caching and SLM/LLM routing cut GPU inference cost by 40-70% without sacrificing answer quality."
    ],
    nodes: [
      { role: "Prompt Gateway", plane: "edge", col: 0, row: 1, name: "Semantic AI API Gateway", tech: "LiteLLM / Kong AI / Envoy", icon: "ai", protocol: "HTTPS / SSE Token Stream", desc: "Normalizes chat payloads, enforces per-tenant token quotas, and propagates user ACL identity headers." },
      { role: "Guardrail Gate", plane: "security", col: 1, row: 1, name: "PII & Prompt-Injection Guard", tech: "NeMo Guardrails / Presidio", icon: "sec", protocol: "Sync Classifier / Policy", desc: "Redacts PII secrets, blocks jailbreak/injection payloads on input, and checks groundedness on output." },
      { role: "Model Router", plane: "ai", col: 2, row: 1, name: "Multi-Model LLM/SLM Router", tech: "vLLM / Vertex / Bedrock Router", icon: "ai", protocol: "gRPC / OpenAI-Compat API", desc: "Routes simple tasks to fast distilled SLMs and complex synthesis to frontier LLMs under latency and cost budgets." },
      { role: "Hybrid Vector DB", plane: "data", col: 3, row: 0.4, name: "ACL-Aware Hybrid Vector Index", tech: "pgvector / Qdrant / Pinecone", icon: "db", protocol: "HNSW + BM25 + Metadata ACL", desc: "Combines dense embeddings and lexical BM25 search with document-level RBAC filters to ground LLM responses." },
      { role: "Semantic Cache", plane: "data", col: 2, row: 0.1, name: "KV & Semantic Response Cache", tech: "Redis Vector / Prefix Cache", icon: "db", protocol: "Cosine Hit / KV Reuse", desc: "Serves verified cached answers for high-similarity queries and reuses system-prompt KV prefixes to slash latency." },
      { role: "Ingest Pipeline", plane: "cicd", col: 3, row: 1.7, name: "Chunking & Embedding Pipeline", tech: "Unstructured / Airflow / Embed API", icon: "cicd", protocol: "CDC -> Chunk -> Vector Upsert", desc: "Continuously parses enterprise docs, preserves ACL tags, computes embeddings, and refreshes vector partitions." },
      { role: "Reranker Tier", plane: "ai", col: 2.5, row: 0.85, name: "Cross-Encoder Reranker", tech: "Cohere Rerank / BGE-Reranker", icon: "ai", protocol: "Top-50 -> Top-5 Scoring", desc: "Rescores candidate chunks with high precision before injecting context into the LLM window." },
      { role: "Eval Harness", plane: "test", col: 1.9, row: 2.2, name: "Groundedness & Faithfulness Eval", tech: "Ragas / DeepEval / LLM-Judge", icon: "test", protocol: "Async Sample Scoring", desc: "Continuously scores answer faithfulness, citation accuracy, and hallucination drift against golden datasets." },
      { role: "Prompt Registry", plane: "arch", col: 0.9, row: 2.2, name: "Versioned Prompt & Policy Registry", tech: "Langfuse / Git Prompt Store", icon: "arch", protocol: "Immutable Semantic Version", desc: "Stores audited system prompts, few-shot templates, and model parameters with rollback support." },
      { role: "LLM Trace Ledger", plane: "obs", col: 3, row: 2.5, name: "AI Trace, Citation & Token Ledger", tech: "OpenTelemetry GenAI / Langfuse", icon: "obs", protocol: "OTLP GenAI Spans", desc: "Records prompt hashes, retrieved doc IDs, token usage, latency, and cost per tenant for compliance audit." }
    ],
    antiPatterns: [
      { name: "Unfiltered Global Vector Dump", tech: "No-ACL Shared Embeddings", icon: "spaghetti", desc: "Indexes HR payroll, executive emails, and public FAQs into one vector namespace without per-user permission filtering.", risk: "Causes immediate cross-tenant data leakage whenever any employee asks the RAG assistant broad questions." },
      { name: "Raw Unchecked Context Stuffing", tech: "100k Raw Doc Concat", icon: "sticky", desc: "Stuffs every loosely matching raw document directly into the prompt without guardrails, chunking, or reranking.", risk: "Triggers indirect prompt injection from untrusted docs, explodes token bills, and degrades answer accuracy." },
      { name: "Static Stale Embeddings Export", tech: "One-Time Manual Script", icon: "floppy", desc: "Embeds documentation once during prototype launch with no automated CDC re-indexing pipeline.", risk: "Serves outdated policy and pricing hallucinations weeks after source documents change." },
      { name: "Zero-Eval Production Prompt Edit", tech: "Live String Hot-Swap", icon: "fax", desc: "Edits production system prompts directly in app memory without versioning or regression evaluation.", risk: "Silently breaks structured JSON outputs and introduces safety regressions with no rollback path." }
    ],
    edges: [
      { a: 0, b: 1, flow: "Prompt Screening", proto: "HTTPS / Redaction", bi: true, inP: "Raw user prompt + tenant ACL claims", outP: "Sanitized prompt / safe response", desc: "Gateway sends inputs and responses through PII & Prompt-Injection Guard" },
      { a: 1, b: 2, flow: "Safe Model Dispatch", proto: "gRPC / Policy Token", bi: true, inP: "Validated prompt + safety policy", outP: "Grounded LLM completion + citations", desc: "Guardrail Gate forwards clean prompts to Multi-Model Router" },
      { a: 2, b: 3, unless: 6, flow: "Hybrid Retrieval", proto: "HNSW + BM25 + ACL", bi: true, inP: "Query embedding + user ACL filter", outP: "Top-k authorized context chunks", desc: "Model Router queries Hybrid Vector Index directly when Reranker is omitted" },
      { a: 2, b: 6, flow: "Retrieval Orchestration", proto: "gRPC / Top-K Context", bi: true, inP: "Query + candidate retrieval request", outP: "Top-5 high-precision reranked chunks", desc: "Model Router requests precision-scored context from Cross-Encoder Reranker" },
      { a: 6, b: 3, flow: "Candidate Recall", proto: "Dense + BM25 Top-50", bi: true, inP: "Hybrid query + tenant ACL filter", outP: "Top-50 candidate document chunks", desc: "Reranker fetches broad recall candidates from ACL-Aware Hybrid Vector Index" },
      { a: 2, b: 4, flow: "Semantic Cache Lookup", proto: "Cosine / KV Prefix", bi: true, inP: "Normalized prompt vector + hash", outP: "Cached completion or miss", desc: "Model Router checks Semantic Cache before spending GPU compute" },
      { a: 5, b: 3, flow: "Vector Upsert", proto: "Batch Embedding Sync", bi: false, inP: "Chunked vectors + ACL metadata", outP: "Indexed segment commit ACK", desc: "Ingest Pipeline continuously refreshes Hybrid Vector Index" },
      { a: 2, b: 7, flow: "Online Eval Sample", proto: "Async Eval Event", bi: false, inP: "Prompt, retrieved chunks & output", outP: "Faithfulness & groundedness score", desc: "Model Router streams sampled completions to Eval Harness" },
      { a: 8, b: 2, flow: "Prompt Template", proto: "Versioned Config Pull", bi: false, inP: "Pinned system prompt vX + params", outP: "Active template checksum", desc: "Versioned Prompt Registry supplies audited templates to Model Router" },
      { a: 2, b: 9, flow: "GenAI Telemetry", proto: "OTLP GenAI Spans", bi: false, inP: "Token counts, doc citations & latency", outP: "Immutable cost & audit ledger row", desc: "Model Router logs full inference spans to AI Trace Ledger" }
    ]
  },
  {
    id: "ai_agentic_platform",
    disc: "AI",
    title: "Autonomous Agentic Tool-Use Platform",
    brief: "Orchestrate multi-step AI agents with bounded reasoning budgets, sandboxed tool execution, human-in-the-loop approvals, and scoped episodic memory.",
    takeaways: [
      "Sandboxed tool runners isolate side effects (SQL, code, APIs) with least-privilege scoped credentials.",
      "Explicit step budgets and human-in-the-loop gates prevent runaway agent loops and unauthorized destructive actions.",
      "Scoped episodic memory with TTL and consent controls keeps personalization compliant and accurate."
    ],
    nodes: [
      { role: "Agent Gateway", plane: "edge", col: 0, row: 1, name: "Session & Streaming Agent GW", tech: "WebSocket / SSE Orchestrator", icon: "ai", protocol: "WSS / SSE / Auth Claims", desc: "Manages persistent multi-turn user sessions, streams intermediate reasoning status, and enforces rate limits." },
      { role: "Planner Loop", plane: "ai", col: 1.1, row: 1, name: "Bounded Agentic Planner Runtime", tech: "LangGraph / Temporal Workflow", icon: "ai", protocol: "Durable State Graph", desc: "Executes deterministic state-machine reasoning steps with strict max-step, token, and retry budgets." },
      { role: "LLM Inference", plane: "ai", col: 2.2, row: 0.3, name: "Structured Tool-Calling LLM", tech: "Gemini / Frontier Tool-Use API", icon: "ai", protocol: "JSON Schema Function Calling", desc: "Generates schema-constrained plans and typed tool invocations with strict JSON grammar enforcement." },
      { role: "Tool Sandbox", plane: "security", col: 2.2, row: 1.7, name: "Ephemeral Sandboxed Tool Runner", tech: "gVisor / Firecracker MicroVM", icon: "sec", protocol: "Scoped MCP / MicroVM IPC", desc: "Executes code, API calls, and read-only queries inside isolated microVMs with strict egress allowlists." },
      { role: "Memory Store", plane: "data", col: 1.1, row: 2.3, name: "Scoped Episodic & State Memory", tech: "Postgres + Vector TTL Store", icon: "db", protocol: "Session Checkpoint / TTL", desc: "Persists workflow checkpoints and user-consented preferences with automatic retention expiration." },
      { role: "Tool Registry", plane: "arch", col: 3.1, row: 1, name: "MCP Tool Schema & Policy Catalog", tech: "Model Context Protocol Registry", icon: "hub", protocol: "Signed JSON-RPC Schemas", desc: "Maintains signed tool descriptors, parameter constraints, and read vs. write risk classifications." },
      { role: "HITL Gate", plane: "security", col: 3.1, row: 2.2, name: "Human-in-the-Loop Approval Gate", tech: "Async Approval Queue / UI", icon: "sec", protocol: "Pause/Resume Signed Grant", desc: "Pauses high-risk write actions (refunds, schema changes, emails) until an authorized human approves." },
      { role: "Safety Filter", plane: "security", col: 0.1, row: 2.2, name: "Tool-Output Injection Shield", tech: "Indirect Injection Classifier", icon: "sec", protocol: "Content Sanitizer", desc: "Inspects untrusted web/document tool outputs for hidden prompt-injection instructions before re-entry." },
      { role: "Trajectory Eval", plane: "test", col: 2.2, row: 2.7, name: "Agent Trajectory Eval Suite", tech: "Tool-Accuracy Benchmark", icon: "test", protocol: "Replay Trace Grader", desc: "Evaluates end-to-end tool selection accuracy, step efficiency, and policy adherence on replayed traces." },
      { role: "Audit Ledger", plane: "obs", col: 3.1, row: 0.1, name: "Action & Cost Audit Ledger", tech: "Immutable OTel Event Store", icon: "obs", protocol: "Signed Action Receipts", desc: "Records every tool call, arguments, human approval signature, and token spend for non-repudiation." }
    ],
    antiPatterns: [
      { name: "Direct Prod Shell Exec", tech: "eval() / Unsandboxed Bash", icon: "spaghetti", desc: "Passes raw LLM-generated shell or SQL strings straight to the host operating system with admin privileges.", risk: "One indirect prompt injection results in full remote code execution and database destruction." },
      { name: "Infinite While-True Agent Loop", tech: "Unbounded Self-Retry", icon: "rotary", desc: "Allows the agent to retry failing tool calls indefinitely with no step limit or dollar budget cap.", risk: "Drains API budgets overnight and DDoSes internal downstream APIs during partial outages." },
      { name: "Shared Unscoped Global Memory", tech: "Append-All Text File", icon: "sticky", desc: "Writes every user's conversation snippets into a single shared memory bank read by all future sessions.", risk: "Leaks private customer context across users and poisons future plans with contradictory stale facts." },
      { name: "Auto-Approve Destructive Writes", tech: "Bypass Confirmation Flag", icon: "fax", desc: "Grants autonomous agents unilateral permission to issue wire transfers, delete records, or deploy code.", risk: "Turns minor model misinterpretations into irreversible financial or operational incidents." }
    ],
    edges: [
      { a: 0, b: 1, flow: "Session Stream", proto: "WSS / Durable State", bi: true, inP: "User goal + scoped auth token", outP: "Streamed step status & final answer", desc: "Agent Gateway dispatches user goals into Bounded Planner Runtime" },
      { a: 1, b: 2, flow: "Reasoning Step", proto: "Structured JSON Schema", bi: true, inP: "State context + allowed tool schemas", outP: "Next thought + typed tool call", desc: "Planner Loop calls Structured Tool-Calling LLM for bounded decisions" },
      { a: 1, b: 3, flow: "Sandboxed Exec", proto: "MicroVM / MCP IPC", bi: true, inP: "Signed tool call + least-priv token", outP: "Isolated execution output / error", desc: "Planner Loop executes side effects strictly inside Ephemeral Tool Sandbox" },
      { a: 1, b: 4, flow: "Checkpoint Sync", proto: "Transactional State", bi: true, inP: "Step checkpoint & session ID", outP: "Restored state & scoped memory", desc: "Planner Loop persists checkpoints and recalls scoped memory" },
      { a: 5, b: 1, flow: "Schema Discovery", proto: "Signed MCP Catalog", bi: false, inP: "Allowed tool schemas & risk tier", outP: "Validated tool manifest", desc: "MCP Tool Catalog supplies permitted tool definitions to Planner Loop" },
      { a: 5, b: 3, flow: "Runtime Policy", proto: "Sandbox Capability Rule", bi: false, inP: "Egress allowlist & parameter bounds", outP: "Enforced MicroVM policy", desc: "MCP Tool Catalog enforces sandbox capability limits on Tool Runner" },
      { a: 3, b: 6, flow: "Write Approval", proto: "Pause / Signed Grant", bi: true, inP: "High-risk write intent + diff preview", outP: "Human approve / reject token", desc: "Tool Sandbox pauses high-impact actions at Human-in-the-Loop Gate" },
      { a: 3, b: 7, flow: "Output Shield", proto: "Indirect Injection Scan", bi: true, inP: "Untrusted external tool response", outP: "Sanitized data or injection block", desc: "Tool Sandbox scans untrusted external responses through Safety Filter" },
      { a: 1, b: 8, flow: "Trajectory Replay", proto: "Async Trace Export", bi: false, inP: "Full multi-step tool trajectory", outP: "Step-efficiency & safety score", desc: "Planner Loop exports completed runs to Trajectory Eval Suite" },
      { a: 3, b: 9, flow: "Action Audit", proto: "Signed OTel Receipt", bi: false, inP: "Tool name, args hash & approval ID", outP: "Immutable audit entry", desc: "Tool Sandbox writes tamper-evident action logs to Audit Ledger" }
    ]
  },
  {
    id: "ai_mlops_feature_mesh",
    disc: "AI",
    title: "Production MLOps Feature & Inference Mesh",
    brief: "Prevent training-serving skew with a unified feature store, reproducible GPU training, versioned model registry, and drift-monitored online inference.",
    takeaways: [
      "A dual online/offline feature store eliminates training-serving skew by computing identical feature definitions.",
      "Model registries with lineage and shadow validation prevent silent accuracy regressions in production.",
      "Continuous feature-drift detection triggers timely retraining before business KPIs degrade."
    ],
    nodes: [
      { role: "Feature Ingest", plane: "data", col: 0, row: 1, name: "Streaming & Batch Feature Ingest", tech: "Kafka + Flink / Spark", icon: "db", protocol: "Unified Transform DAG", desc: "Computes point-in-time historical features and real-time sliding-window aggregates from identical code." },
      { role: "Feature Store", plane: "data", col: 1, row: 1, name: "Dual Online/Offline Feature Store", tech: "Feast / Tecton / Redis + Parquet", icon: "db", protocol: "Low-Latency KV + Parquet", desc: "Serves sub-10ms online feature vectors for inference while preserving point-in-time offline training sets." },
      { role: "Model Registry", plane: "cicd", col: 2, row: 1, name: "Signed Model & Lineage Registry", tech: "MLflow / Vertex Registry", icon: "cicd", protocol: "Artifact Digest + Metadata", desc: "Versions model weights, hyperparameters, training dataset hashes, and stage promotion gates." },
      { role: "Inference Mesh", plane: "ai", col: 3, row: 1, name: "Autoscaling GPU Inference Fleet", tech: "Triton / KServe / Ray Serve", icon: "ai", protocol: "gRPC / Dynamic Batching", desc: "Serves low-latency predictions with dynamic tensor batching, GPU autoscaling, and canary traffic splits." },
      { role: "GPU Trainer", plane: "ai", col: 1.5, row: 0.1, name: "Distributed GPU Training Cluster", tech: "Ray Train / Kubeflow / PyTorch", icon: "ai", protocol: "NCCL / Checkpoint Store", desc: "Runs reproducible multi-node training jobs on spot/reserved GPU pools with experiment tracking." },
      { role: "Validation Gate", plane: "test", col: 2.5, row: 0.1, name: "Offline Slice & Fairness Gate", tech: "TFMA / Great Expectations", icon: "test", protocol: "AUC / Slice Metric Gate", desc: "Verifies candidate models beat production baselines across demographic slices and latency budgets." },
      { role: "Prediction API", plane: "edge", col: 3.1, row: 2.1, name: "Low-Latency Scoring Gateway", tech: "Envoy / FastAPI gRPC", icon: "edge", protocol: "gRPC / SLA Timeout", desc: "Enriches live application requests with online features and routes to active or shadow model endpoints." },
      { role: "Drift Monitor", plane: "obs", col: 2, row: 2.3, name: "Data & Concept Drift Detector", tech: "Evidently / Arize / WhyLabs", icon: "obs", protocol: "PSI / KL-Divergence Stream", desc: "Compares live feature distributions and delayed ground-truth labels against training baselines." },
      { role: "Retrain Trigger", plane: "cicd", col: 0.9, row: 2.3, name: "Automated Retraining Orchestrator", tech: "Kubeflow Pipelines / Dagster", icon: "cicd", protocol: "Drift Event -> Pipeline Run", desc: "Schedules fresh training pipelines automatically when drift exceeds thresholds or new labels arrive." },
      { role: "Explainability", plane: "security", col: 3.1, row: 0.1, name: "SHAP Explainability & Compliance", tech: "SHAP / Model Card Ledger", icon: "sec", protocol: "Attribution Audit Log", desc: "Generates feature-attribution explanations and model cards required for regulated credit/medical decisions." }
    ],
    antiPatterns: [
      { name: "Notebook-to-Prod Pickle Drop", tech: "Manual .pkl SCP Copy", icon: "floppy", desc: "Exports a locally trained Jupyter notebook pickle file and copies it straight onto a production server.", risk: "Breaks reproducibility, introduces arbitrary code execution risks via pickle, and loses dataset lineage." },
      { name: "Divergent SQL vs Python Features", tech: "Duplicate Feature Logic", icon: "spaghetti", desc: "Computes training features with offline SQL scripts while rewriting separate ad-hoc logic in app code for serving.", risk: "Creates silent training-serving skew where offline AUC looks great while live predictions fail." },
      { name: "Target Leakage Lookahead Join", tech: "Unbounded Future Join", icon: "sticky", desc: "Joins training labels using current mutable table rows instead of point-in-time historical snapshots.", risk: "Produces artificially inflated offline accuracy that collapses immediately on real unseen traffic." },
      { name: "Unmonitored Set-and-Forget Model", tech: "Zero Drift Alerting", icon: "tape", desc: "Deploys a fraud or pricing model without tracking live input shifts or delayed ground-truth outcomes.", risk: "Allows silent concept drift to erode revenue or miss new fraud rings for months." }
    ],
    edges: [
      { a: 0, b: 1, flow: "Feature Materialize", proto: "Online KV + Offline Parquet", bi: false, inP: "Computed real-time & batch features", outP: "Versioned feature view commit", desc: "Ingest populates both online and offline tables in Dual Feature Store" },
      { a: 1, b: 2, unless: 4, flow: "Training Lineage", proto: "Snapshot Hash", bi: false, inP: "Point-in-time feature dataset", outP: "Registered model artifact", desc: "Feature Store feeds baseline training lineage into Model Registry" },
      { a: 1, b: 4, flow: "Point-in-Time Read", proto: "Parquet / Ray Data", bi: false, inP: "Time-travel training dataset", outP: "Sharded GPU mini-batches", desc: "Feature Store supplies leak-free point-in-time datasets to GPU Trainer" },
      { a: 4, b: 2, unless: 5, flow: "Model Publish", proto: "Weights + Hyperparams", bi: false, inP: "Trained weights + lineage hash", outP: "Versioned model URI", desc: "GPU Trainer publishes candidate artifacts directly to Model Registry" },
      { a: 4, b: 5, flow: "Candidate Eval", proto: "Holdout Benchmark", bi: false, inP: "Candidate model + eval slices", outP: "Pass/fail fairness & AUC report", desc: "GPU Trainer submits candidate weights to Offline Validation Gate" },
      { a: 5, b: 2, flow: "Gated Promotion", proto: "Signed Stage Tag", bi: false, inP: "Verified model + benchmark proof", outP: "Production-ready registry tag", desc: "Validation Gate promotes passing models into Signed Model Registry" },
      { a: 2, b: 3, flow: "Model Rollout", proto: "OCI / Weight Pull", bi: false, inP: "Pinned model digest + canary config", outP: "Warm GPU endpoint ready", desc: "Model Registry deploys signed weights to GPU Inference Fleet" },
      { a: 1, b: 3, unless: 6, flow: "Online Vector Lookup", proto: "Sub-10ms Redis/KV", bi: true, inP: "Entity ID lookup", outP: "Fresh real-time feature vector", desc: "Inference Fleet fetches real-time vectors directly when Scoring GW is omitted" },
      { a: 6, b: 1, flow: "Feature Hydration", proto: "Sub-10ms KV Read", bi: true, inP: "Entity keys from live request", outP: "Low-latency feature vector", desc: "Scoring Gateway hydrates requests from Online Feature Store" },
      { a: 6, b: 3, flow: "Tensor Inference", proto: "gRPC / Dynamic Batch", bi: true, inP: "Hydrated feature tensor", outP: "Prediction score + model version", desc: "Scoring Gateway calls GPU Inference Fleet for real-time scoring" },
      { a: 3, b: 7, flow: "Inference Telemetry", proto: "Async Feature/Score Log", bi: false, inP: "Live feature vectors & predictions", outP: "Drift PSI & accuracy metrics", desc: "Inference Fleet streams predictions to Drift Detector" },
      { a: 7, b: 8, flow: "Drift Alert", proto: "Threshold Event", bi: false, inP: "PSI breach / accuracy drop alert", outP: "Triggered retrain pipeline ID", desc: "Drift Detector triggers Automated Retraining Orchestrator" },
      { a: 8, b: 4, flow: "Scheduled Retrain", proto: "Pipeline Spec", bi: false, inP: "Fresh time window + compute quota", outP: "New training job run", desc: "Retraining Orchestrator launches updated runs on GPU Trainer" },
      { a: 3, b: 9, flow: "Attribution Audit", proto: "SHAP Vector Stream", bi: false, inP: "Prediction + top feature weights", outP: "Regulated audit explanation", desc: "Inference Fleet emits feature attributions to Explainability Ledger" }
    ]
  },

  // ==================== DATABASE & DATA (3 BLUEPRINTS) ====================
  {
    id: "db_lakehouse_medallion",
    disc: "Database",
    title: "LakeHouse Medallion & Iceberg ACID Fabric",
    brief: "Stream transactional changes via log-based CDC into an open Apache Iceberg LakeHouse with ACID snapshots, incremental SQL ELT, and contract quality gates.",
    takeaways: [
      "Log-based CDC captures every commit from WAL/binlogs with near-zero lock overhead on OLTP databases.",
      "Open table formats like Apache Iceberg bring ACID transactions, time travel, and schema evolution to cheap object storage.",
      "Data contract gates stop breaking schema drift before curated gold tables poison executive BI or ML features."
    ],
    nodes: [
      { role: "OLTP Primary", plane: "data", col: 0, row: 1, name: "Sharded Relational OLTP Store", tech: "PostgreSQL / Vitess / Aurora", icon: "db", protocol: "ACID SQL / WAL Log", desc: "Primary transactional database handling live customer orders with strict ACID isolation and write-ahead logging." },
      { role: "CDC Agent", plane: "cicd", col: 1, row: 1, name: "Log-Based CDC Connector", tech: "Debezium / DMS WAL Reader", icon: "db", protocol: "Logical Replication Slot", desc: "Tails database WAL/binlog commits asynchronously without running heavy polling queries against primary tables." },
      { role: "Event Log", plane: "arch", col: 2, row: 1, name: "Partitioned Streaming Bus", tech: "Apache Kafka / Redpanda", icon: "hub", protocol: "Avro + Schema Registry", desc: "Durable partitioned ingestion log decoupling upstream OLTP mutations from downstream analytical sinks." },
      { role: "Object Lake", plane: "data", col: 3, row: 0.5, name: "Bronze/Silver Object Data Lake", tech: "S3 / ADLS / GCS Parquet", icon: "db", protocol: "Immutable Parquet/ORC", desc: "Zone-redundant object storage tier holding raw bronze history and compacted silver columnar files." },
      { role: "Iceberg Catalog", plane: "data", col: 3, row: 1.7, name: "LakeHouse ACID Table Catalog", tech: "Apache Iceberg / Unity / Nessie", icon: "db", protocol: "Atomic Snapshot Metadata", desc: "Open metadata catalog providing atomic commits, snapshot time travel, partition evolution, and compaction." },
      { role: "ELT Engine", plane: "compute", col: 2, row: 2.3, name: "Incremental SQL ELT Warehouse", tech: "dbt + Spark / Trino / Snowflake", icon: "db", protocol: "Versioned SQL DAG", desc: "Transforms bronze/silver tables into curated gold business marts using idempotent incremental SQL models." },
      { role: "Quality Gate", plane: "test", col: 1, row: 2.3, name: "Data Contract & Freshness Gate", tech: "Soda / dbt Tests / Monte Carlo", icon: "test", protocol: "SLA & Nullability Check", desc: "Enforces schema contracts, uniqueness, referential checks, and SLA freshness before publishing gold tables." },
      { role: "Query Federation", plane: "compute", col: 2.1, row: 0.1, name: "Federated MPP Query Engine", tech: "Trino / DuckDB / StarRocks", icon: "db", protocol: "Predicate Pushdown SQL", desc: "Serves interactive BI and ad-hoc analytics across Iceberg snapshots with vectorized predicate pushdown." },
      { role: "Governance Cat", plane: "security", col: 3.1, row: 2.6, name: "Column-Level Lineage & Masking", tech: "OpenMetadata / Ranger / Unity", icon: "sec", protocol: "Row/Col RBAC + PII Tag", desc: "Enforces dynamic PII column masking, tag-based access control, and end-to-end lineage tracking." },
      { role: "Compaction Job", plane: "cicd", col: 3.1, row: 0.0, name: "Async Iceberg Compaction Worker", tech: "Iceberg RewriteDataFiles", icon: "cicd", protocol: "Small-File Binpack", desc: "Merges streaming micro-files into optimal 256MB Parquet blocks and expires orphan snapshots." }
    ],
    antiPatterns: [
      { name: "Dual-Write App Cron Script", tech: "App Writes OLTP + Lake", icon: "spaghetti", desc: "Has application servers write directly to both PostgreSQL and S3 Parquet files inside the same request handler.", risk: "Causes silent split-brain drift whenever one write succeeds and the other times out or rolls back." },
      { name: "SELECT * Full-Table Polling", tech: "Hourly Lock-Heavy Dump", icon: "tape", desc: "Runs unindexed full-table SELECT dumps directly against the live OLTP primary every 15 minutes.", risk: "Saturates OLTP IOPS, misses hard deletes, and triggers customer-facing checkout timeouts." },
      { name: "Unpartitioned Small-File Swamp", tech: "1-Row JSON per Event", icon: "sticky", desc: "Writes every single Kafka event as a separate 2KB JSON file into one flat cloud bucket folder.", risk: "Crushes metadata listing performance and multiplies analytical query costs by 50x." },
      { name: "Unversioned CSV Email Drop", tech: "Ad-hoc Manual Spreadsheets", icon: "floppy", desc: "Distributes nightly analytics as emailed CSV files with no schema contracts, PII masking, or audit lineage.", risk: "Breaks reproducibility, leaks unmasked PII, and creates conflicting revenue numbers across teams." }
    ],
    edges: [
      { a: 0, b: 1, flow: "WAL CDC Stream", proto: "Logical Replication", bi: false, inP: "Committed WAL/binlog row deltas", outP: "LSN checkpoint ACK", desc: "OLTP Primary streams committed changes cleanly to Log-Based CDC Agent" },
      { a: 1, b: 2, flow: "Schema Event Publish", proto: "Kafka / Avro", bi: false, inP: "Key-partitioned CDC envelope", outP: "Durable broker offset ACK", desc: "CDC Agent publishes ordered change events to Partitioned Streaming Bus" },
      { a: 2, b: 3, flow: "Micro-Batch Land", proto: "Parquet Sink", bi: false, inP: "Compacted bronze Parquet files", outP: "Immutable object URI", desc: "Streaming Bus lands immutable bronze files into Object Data Lake" },
      { a: 3, b: 4, flow: "ACID Snapshot Commit", proto: "Iceberg Manifest", bi: true, inP: "New Parquet manifest pointers", outP: "Atomic snapshot ID commit", desc: "Object Data Lake registers atomic table snapshots in Iceberg Catalog" },
      { a: 4, b: 5, flow: "Incremental ELT", proto: "SQL / dbt Merge", bi: true, inP: "Incremental silver/gold diffs", outP: "Curated gold Iceberg commit", desc: "ELT Engine reads/commits incremental transformations via Iceberg Catalog" },
      { a: 5, b: 6, flow: "Contract Verification", proto: "dbt / Data Contract", bi: false, inP: "Row counts, nulls & freshness", outP: "Publish pass or quarantine halt", desc: "ELT Engine validates gold tables through Data Contract Quality Gate" },
      { a: 7, b: 4, flow: "Federated Scan", proto: "Iceberg Snapshot SQL", bi: true, inP: "Predicate-pushed BI query", outP: "Vectorized Parquet result set", desc: "Federated MPP Query Engine reads consistent snapshots from Iceberg Catalog" },
      { a: 8, b: 4, flow: "Fine-Grained RBAC", proto: "Masking & Lineage Policy", bi: false, inP: "Column PII tags & row filters", outP: "Authorized metadata view", desc: "Governance Catalog enforces PII masking and lineage on Iceberg tables" },
      { a: 9, b: 4, flow: "Table Maintenance", proto: "RewriteDataFiles", bi: false, inP: "Binpack & snapshot expiry plan", outP: "Compacted manifest commit", desc: "Compaction Worker optimizes small files inside Iceberg Catalog" }
    ]
  },
  {
    id: "db_sharded_oltp",
    disc: "Database",
    title: "High-Throughput Sharded OLTP & Cache Fabric",
    brief: "Scale write-heavy transactional workloads using connection pooling, shard routing, read-replica offloading, cache-aside acceleration, and automated HA failover.",
    takeaways: [
      "Connection poolers prevent thousands of microservice pods from exhausting database backend processes.",
      "Read replicas absorb analytical/read spikes while keeping strict read-your-writes sessions routed to the shard primary.",
      "Consensus-backed HA orchestrators automate sub-15s failover without split-brain double writes."
    ],
    nodes: [
      { role: "App Tier", plane: "compute", col: 0, row: 1, name: "Stateless Transaction Services", tech: "Go / Java Microservices", icon: "arch", protocol: "Prepared SQL / Idempotent Tx", desc: "Stateless API pods executing short-lived parameterized transactions with tenant shard keys." },
      { role: "Conn Pooler", plane: "arch", col: 1, row: 1, name: "Transaction Connection Pooler", tech: "PgBouncer / ProxySQL / Vitess", icon: "hub", protocol: "Multiplexed Tx Pooling", desc: "Multiplexes tens of thousands of ephemeral app connections onto a lean, bounded pool of DB worker sockets." },
      { role: "Primary Shard", plane: "data", col: 2.2, row: 0.5, name: "Sharded OLTP Primary Nodes", tech: "PostgreSQL Citus / Vitess Shard", icon: "db", protocol: "ACID Primary Write + WAL", desc: "Horizontally partitioned primary shards owning disjoint tenant key ranges with synchronous local quorum." },
      { role: "Read Replicas", plane: "data", col: 2.2, row: 1.7, name: "Async Read-Replica Fleet", tech: "Multi-AZ Streaming Replicas", icon: "db", protocol: "WAL Streaming / Read-Only", desc: "Serves high-fanout read queries and reporting dashboards to isolate primary write latency." },
      { role: "Cache Tier", plane: "data", col: 1, row: 0.1, name: "Distributed Cache-Aside Cluster", tech: "Redis Cluster / Valkey", icon: "db", protocol: "Sub-ms RESP / TTL + Invalidate", desc: "Absorbs hot-key lookups and session reads with jittered TTLs and stampede-protection locking." },
      { role: "HA Failover", plane: "cicd", col: 3.1, row: 1.1, name: "Consensus HA Failover Controller", tech: "Patroni + etcd / Orchestrator", icon: "cicd", protocol: "Raft Leader Lease / Fencing", desc: "Monitors shard heartbeats via Raft consensus and promotes the most caught-up replica with STONITH fencing." },
      { role: "PITR Backup", plane: "data", col: 3.1, row: 0.1, name: "Continuous WAL PITR Archive", tech: "pgBackRest / S3 WAL Archive", icon: "db", protocol: "Encrypted WAL Segment Push", desc: "Streams continuous WAL archives and base backups enabling point-in-time recovery to any second." },
      { role: "Outbox Relay", plane: "arch", col: 3.1, row: 2.2, name: "Transactional Outbox Publisher", tech: "Outbox Table + Debezium", icon: "hub", protocol: "Atomic Commit -> Event", desc: "Guarantees domain events are published if and only if the local shard transaction commits." },
      { role: "Schema Guard", plane: "cicd", col: 0.1, row: 2.2, name: "Zero-Downtime Migration Gate", tech: "gh-ost / Expand-Contract CI", icon: "cicd", protocol: "Online Non-Locking DDL", desc: "Enforces expand-and-contract schema migrations that never take long table-wide exclusive locks." },
      { role: "Query APM", plane: "obs", col: 1.5, row: 2.5, name: "Slow-Query & Lock Telemetry", tech: "pg_stat_statements / pganalyze", icon: "obs", protocol: "Digest & Wait-Event Metrics", desc: "Surfaces lock contention, replication lag, index bloat, and sequential scans in real time." }
    ],
    antiPatterns: [
      { name: "Unpooled Per-Request DB Sockets", tech: "New TCP Socket per HTTP Call", icon: "spaghetti", desc: "Opens a fresh database TCP/TLS connection from every serverless or container request without pooling.", risk: "Exhausts max_connections and RAM during minor traffic bursts, taking the entire database offline." },
      { name: "Cross-Shard Distributed 2PC Join", tech: "Global XA Locking", icon: "rotary", desc: "Runs multi-shard two-phase commit joins synchronously inside every user-facing checkout API call.", risk: "Amplifies tail latency, creates distributed deadlocks, and turns one slow shard into a global outage." },
      { name: "Blocking ALTER TABLE in Peak", tech: "AccessExclusive Lock DDL", icon: "sticky", desc: "Executes table-rewriting schema changes directly on the primary during peak business hours.", risk: "Queues every read and write behind an exclusive lock, causing immediate API 504 timeouts." },
      { name: "No-TTL Unbounded Cache Write", tech: "Never-Expire Memory Dump", icon: "floppy", desc: "Caches entire database tables in memory without eviction policy, TTL jitter, or write invalidation.", risk: "Triggers OOM eviction storms and serves permanently stale account balances after updates." }
    ],
    edges: [
      { a: 0, b: 1, flow: "Pooled SQL Route", proto: "Shard-Key Multiplex", bi: true, inP: "Prepared SQL + tenant shard key", outP: "Row result / commit ACK", desc: "App Tier sends all DB traffic through Transaction Connection Pooler" },
      { a: 1, b: 2, flow: "Primary Write Route", proto: "ACID Tx Socket", bi: true, inP: "Write tx & read-your-writes SQL", outP: "Committed tx result", desc: "Connection Pooler routes writes to target Sharded OLTP Primary" },
      { a: 1, b: 3, flow: "Read Split Route", proto: "Lag-Aware Read Pool", bi: true, inP: "Read-only SQL queries", outP: "Replica result set", desc: "Connection Pooler offloads eligible read queries to Read-Replica Fleet" },
      { a: 2, b: 3, flow: "WAL Replication", proto: "Streaming Physical WAL", bi: false, inP: "Ordered WAL byte stream", outP: "Replay LSN heartbeat", desc: "Primary Shards stream WAL updates continuously to Read Replicas" },
      { a: 0, b: 4, flow: "Cache-Aside Lookup", proto: "RESP / Jittered TTL", bi: true, inP: "Hot-key GET or cache invalidate", outP: "Sub-ms hit or miss signal", desc: "App Tier checks Distributed Cache-Aside Cluster before hitting SQL" },
      { a: 5, b: 2, flow: "Leader Lease & Fence", proto: "Raft / STONITH", bi: true, inP: "Leader lease renewal & health", outP: "Primary lock status / demote", desc: "HA Failover Controller maintains leader lease and fencing on Primary Shard" },
      { a: 5, b: 3, flow: "Replica Promotion", proto: "Failover Election", bi: true, inP: "LSN lag check & promote command", outP: "New primary election ACK", desc: "HA Failover Controller promotes caught-up Read Replica on primary failure" },
      { a: 2, b: 6, flow: "Continuous PITR", proto: "Encrypted WAL Archive", bi: false, inP: "Base backup + WAL segments", outP: "Verified restore point", desc: "Primary Shards archive WAL segments continuously for PITR recovery" },
      { a: 2, b: 7, flow: "Outbox Tail", proto: "Atomic Outbox CDC", bi: false, inP: "Committed outbox event rows", outP: "Published broker ACK", desc: "Transactional Outbox Publisher emits reliable events from Primary Shards" },
      { a: 8, b: 2, flow: "Online DDL", proto: "Expand-Contract Migration", bi: false, inP: "Lock-safe additive DDL step", outP: "Schema version ACK", desc: "Zero-Downtime Migration Gate applies safe schema changes to Primary Shards" },
      { a: 1, b: 9, flow: "Query Telemetry", proto: "Digest & Wait Stats", bi: false, inP: "Query latencies, pool wait & lag", outP: "Index & contention alerts", desc: "Connection Pooler emits pool saturation and query stats to Query APM" }
    ]
  },
  {
    id: "db_streaming_graph",
    disc: "Database",
    title: "Real-Time Streaming & Polyglot Graph Analytics",
    brief: "Correlate high-velocity event streams with multi-hop graph traversals and time-series rollups for real-time fraud rings, supply-chain lineage, and recommendations.",
    takeaways: [
      "Stateful stream processors compute windowed aggregations before writing enriched edges to graph and time-series stores.",
      "Property graphs traverse 4-hop relationship rings in milliseconds where relational self-joins collapse.",
      "Dead-letter isolation and schema registries keep malformed producer events from halting stream pipelines."
    ],
    nodes: [
      { role: "Event Ingress", plane: "edge", col: 0, row: 1, name: "High-Throughput Event Collector", tech: "Kafka / Pulsar / Kinesis", icon: "hub", protocol: "Partitioned Protobuf", desc: "Ingests millions of payment, click, and device events per second with strict partition ordering." },
      { role: "Stream Engine", plane: "compute", col: 1.1, row: 1, name: "Stateful Stream Processor", tech: "Apache Flink / Kafka Streams", icon: "arch", protocol: "RocksDB Window State", desc: "Performs tumbling/sliding window joins, sessionization, and entity enrichment with exactly-once checkpoints." },
      { role: "Graph Engine", plane: "data", col: 2.3, row: 0.4, name: "Distributed Property Graph DB", tech: "Neo4j / Neptune / TigerGraph", icon: "db", protocol: "Cypher / Gremlin / Bolt", desc: "Indexes accounts, devices, cards, and merchants as vertices/edges for millisecond multi-hop ring detection." },
      { role: "Time-Series DB", plane: "data", col: 2.3, row: 1.7, name: "Real-Time OLAP & Time-Series", tech: "ClickHouse / Pinot / Timescale", icon: "db", protocol: "Columnar Sub-Second SQL", desc: "Stores high-cardinality event timelines and velocity rollups for instant drill-down dashboards." },
      { role: "Schema Registry", plane: "arch", col: 0.2, row: 0.1, name: "Protobuf/Avro Schema Registry", tech: "Confluent / Apicurio Registry", icon: "arch", protocol: "Backward-Compat Check", desc: "Validates wire schema compatibility so producer upgrades never crash downstream stream jobs." },
      { role: "Query API", plane: "edge", col: 3.2, row: 1.0, name: "Polyglot Analytics Query API", tech: "GraphQL / gRPC Aggregator", icon: "hub", protocol: "Federated Graph + OLAP", desc: "Unifies graph neighborhood paths with real-time velocity counts into one low-latency decision API." },
      { role: "Alert Engine", plane: "obs", col: 3.2, row: 2.2, name: "Real-Time Anomaly & Case Sink", tech: "Case Queue / Pager / Webhook", icon: "obs", protocol: "Scored Risk Event", desc: "Triggers automated account freezes or analyst investigation cases when graph + velocity thresholds fire." },
      { role: "DLQ Quarantine", plane: "test", col: 1.1, row: 2.3, name: "Poison-Pill DLQ & Replay Vault", tech: "Dead-Letter Topic + Replay UI", icon: "test", protocol: "Quarantined Event Envelope", desc: "Captures malformed or schema-violating records without blocking healthy stream partition progress." },
      { role: "Cold Archive", plane: "data", col: 0.1, row: 2.2, name: "Immutable Event Replay Lake", tech: "S3 / Iceberg Raw Archive", icon: "db", protocol: "Tiered Storage Offload", desc: "Retains full historical event streams cheaply for backfilling new Flink jobs and regulatory audits." },
      { role: "Lag Monitor", plane: "obs", col: 2.1, row: 2.6, name: "Consumer Lag & Checkpoint APM", tech: "Prometheus / Flink Metrics", icon: "obs", protocol: "Watermark & Backpressure", desc: "Tracks watermark delay, RocksDB checkpoint duration, and consumer group lag across partitions." }
    ],
    antiPatterns: [
      { name: "6-Level Recursive SQL Self-Join", tech: "OLTP Cross-Join Query", icon: "spaghetti", desc: "Runs deep recursive multi-hop fraud ring traversals directly on a row-oriented OLTP database.", risk: "Explodes memory and CPU usage exponentially, starving live customer transactions." },
      { name: "Crash-on-Bad-JSON Consumer", tech: "Unchecked JSON.parse Loop", icon: "sticky", desc: "Halts the entire stream consumer group whenever a single upstream event contains an unexpected field type.", risk: "One poison-pill message backs up millions of live events until manual offset surgery." },
      { name: "Nightly Batch Fraud Detection", tech: "T+1 Day Cron ETL", icon: "tape", desc: "Waits until midnight batch runs to correlate stolen card clusters and compromised devices.", risk: "Allows automated fraud rings to drain accounts for 24 hours before detection." },
      { name: "Unpartitioned Single-Node Broker", tech: "In-Memory Queue on 1 VM", icon: "floppy", desc: "Buffers live telemetry inside a single-node non-replicated in-memory queue.", risk: "Loses all in-flight events on a single VM reboot and cannot scale horizontally." }
    ],
    edges: [
      { a: 0, b: 1, flow: "Ordered Stream", proto: "Partitioned Protobuf", bi: false, inP: "High-velocity entity & tx events", outP: "Exactly-once offset commit", desc: "Event Collector feeds partitioned streams into Stateful Stream Processor" },
      { a: 1, b: 2, flow: "Graph Edge Upsert", proto: "Idempotent Bolt/Cypher", bi: false, inP: "Enriched vertex & relationship edges", outP: "Graph commit ACK", desc: "Stream Processor updates live entity links in Property Graph DB" },
      { a: 1, b: 3, flow: "Rollup Insert", proto: "Columnar Micro-Batch", bi: false, inP: "Windowed velocity & timeline rows", outP: "OLAP block commit ACK", desc: "Stream Processor writes windowed aggregates to Real-Time OLAP DB" },
      { a: 4, b: 0, flow: "Schema Contract", proto: "Protobuf Compat ID", bi: false, inP: "Validated schema version ID", outP: "Allow / reject publish", desc: "Schema Registry enforces wire compatibility at Event Collector" },
      { a: 5, b: 2, flow: "Multi-Hop Traverse", proto: "Cypher / Gremlin", bi: true, inP: "3-hop fraud ring query", outP: "Connected cluster & risk path", desc: "Polyglot Query API traverses relationships in Property Graph DB" },
      { a: 5, b: 3, flow: "Velocity Query", proto: "Sub-Second OLAP SQL", bi: true, inP: "Account/device velocity filter", outP: "Aggregated counts & percentiles", desc: "Polyglot Query API reads real-time rollups from Time-Series OLAP DB" },
      { a: 5, b: 6, flow: "Risk Escalation", proto: "Scored Alert Event", bi: false, inP: "Correlated graph + velocity score", outP: "Case ID / containment webhook", desc: "Polyglot Query API routes high-risk matches to Real-Time Alert Engine" },
      { a: 1, b: 7, flow: "Poison Quarantine", proto: "DLQ Envelope", bi: false, inP: "Malformed event + stack reason", outP: "Quarantined offset ACK", desc: "Stream Processor diverts malformed records to DLQ without stalling" },
      { a: 0, b: 8, flow: "Tiered Offload", proto: "Immutable Segment Sync", bi: false, inP: "Raw immutable topic segments", outP: "Cold archive URI", desc: "Event Collector offloads historical segments to Cold Replay Lake" },
      { a: 1, b: 9, flow: "Watermark Telemetry", proto: "Prometheus / OTLP", bi: false, inP: "Backpressure, lag & checkpoint ms", outP: "SLO alert status", desc: "Stream Processor reports watermark health to Consumer Lag APM" }
    ]
  },

  // ==================== SOFTWARE ARCHITECTURE (3 BLUEPRINTS) ====================
  {
    id: "arch_eda_microservices",
    disc: "Architecture",
    title: "Event-Driven Microservices & Saga Mesh",
    brief: "Decouple bounded-context microservices using an async event broker, contract registry, compensating sagas, and API gateway composition without shared databases.",
    takeaways: [
      "Database-per-service preserves bounded-context autonomy and enables independent schema deployments.",
      "Compensating sagas replace brittle distributed locks across multi-service business workflows.",
      "Contract registries prevent silent breaking changes between event producers and downstream subscribers."
    ],
    nodes: [
      { role: "API Gateway", plane: "edge", col: 0, row: 1, name: "BFF & Edge API Gateway", tech: "Kong / Envoy / GraphQL BFF", icon: "hub", protocol: "REST / gRPC / Rate Limit", desc: "Single client entry point handling auth propagation, request routing, response shaping, and circuit breaking." },
      { role: "Order Service", plane: "compute", col: 1.1, row: 0.4, name: "Order Bounded-Context Service", tech: "Private DB + Outbox", icon: "arch", protocol: "gRPC / Domain Events", desc: "Owns order lifecycle state exclusively inside its private database and emits immutable domain events." },
      { role: "Event Broker", plane: "arch", col: 2.1, row: 1.1, name: "Durable Domain Event Broker", tech: "Kafka / NATS JetStream / SNS+SQS", icon: "hub", protocol: "CloudEvents / Pub-Sub", desc: "Asynchronous pub/sub backbone enabling temporal decoupling and fan-out across domain services." },
      { role: "Payment/Inv Svc", plane: "compute", col: 3.1, row: 0.4, name: "Fulfillment & Payment Services", tech: "Independent Bounded Services", icon: "arch", protocol: "Idempotent Event Handler", desc: "Consumes domain events independently with idempotent deduplication keys and private persistence." },
      { role: "Saga Coord", plane: "arch", col: 2.1, row: 0.1, name: "Distributed Saga Orchestrator", tech: "Temporal / Camunda / Step Fn", icon: "arch", protocol: "Compensating State Machine", desc: "Coordinates multi-step checkout workflows and triggers compensating refunds/restocks on downstream failure." },
      { role: "Schema Reg", plane: "cicd", col: 2.1, row: 2.2, name: "AsyncAPI & Schema Registry", tech: "Protobuf / Avro Registry", icon: "cicd", protocol: "Backward-Compat Gate", desc: "Enforces strict semantic versioning and non-breaking evolution for all published domain events." },
      { role: "Service Mesh", plane: "security", col: 1.1, row: 1.8, name: "mTLS & Circuit-Breaker Mesh", tech: "Istio / Linkerd Sidecars", icon: "sec", protocol: "mTLS / Retry Budget", desc: "Provides automatic mutual TLS, outlier ejection, and timeout policies for east-west service calls." },
      { role: "CQRS Read View", plane: "data", col: 3.1, row: 1.8, name: "CQRS Materialized Read Store", tech: "Elasticsearch / Read Projection", icon: "db", protocol: "Async Event Projection", desc: "Builds denormalized query views from domain events so complex searches never join across service DBs." },
      { role: "Idempotency DB", plane: "data", col: 3.1, row: 2.6, name: "Idempotency & Dedup Ledger", tech: "Redis / Unique Key Table", icon: "db", protocol: "Atomic Event-ID Lock", desc: "Ensures at-least-once event retries never double-charge customers or duplicate shipments." },
      { role: "Fitness Probe", plane: "obs", col: 0.2, row: 2.3, name: "Architecture Fitness & Trace Bus", tech: "OpenTelemetry + Coupling Check", icon: "obs", protocol: "Distributed Trace + SLO", desc: "Verifies end-to-end distributed traces, dependency-cycle freedom, and per-service error budgets." }
    ],
    antiPatterns: [
      { name: "Shared Cross-Service Database", tech: "Direct Foreign-Key Reads", icon: "spaghetti", desc: "Allows Order, Billing, and Shipping services to read and write each other's internal tables directly.", risk: "Creates a distributed monolith where any schema refactor breaks unrelated teams simultaneously." },
      { name: "Chatty Sync RPC Cascade", tech: "8-Hop Synchronous Chain", icon: "rotary", desc: "Forces every read request to chain eight synchronous blocking HTTP calls across downstream services.", risk: "Compounds failure probabilities (99%^8 = 92%) and explodes p99 latency under minor jitter." },
      { name: "Unversioned Breaking Events", tech: "Ad-hoc Mutable JSON", icon: "sticky", desc: "Renames or deletes JSON fields in shared Kafka topics without schema registry compatibility checks.", risk: "Silently crashes downstream consumers and corrupts CQRS projections across the enterprise." },
      { name: "Non-Idempotent Retry Handler", tech: "Blind At-Least-Once Exec", icon: "fax", desc: "Processes retried payment messages without checking an event deduplication key.", risk: "Double-charges customers whenever network blips cause broker redelivery." }
    ],
    edges: [
      { a: 0, b: 1, flow: "Ingress Command", proto: "HTTPS -> gRPC", bi: true, inP: "Validated order command + trace ID", outP: "Accepted order ID (202/201)", desc: "API Gateway routes client commands to Order Bounded-Context Service" },
      { a: 1, b: 2, flow: "Domain Event Pub", proto: "CloudEvents / Outbox", bi: false, inP: "OrderCreated immutable event", outP: "Durable broker ACK", desc: "Order Service publishes immutable domain events to Event Broker" },
      { a: 2, b: 3, flow: "Async Fan-Out", proto: "Pub-Sub Subscription", bi: true, inP: "OrderCreated event + event ID", outP: "PaymentCharged / StockReserved", desc: "Fulfillment & Payment Services consume and emit events via Event Broker" },
      { a: 4, b: 2, flow: "Saga Compensation", proto: "Workflow Event State", bi: true, inP: "Step advance / compensate command", outP: "Step outcome / rollback ACK", desc: "Saga Orchestrator drives multi-service steps & rollbacks over Event Broker" },
      { a: 5, b: 2, flow: "Contract Guard", proto: "Avro/Protobuf Check", bi: false, inP: "Event schema ID + compat rule", outP: "Valid contract / reject", desc: "Schema Registry validates event contracts passing through Event Broker" },
      { a: 6, b: 1, flow: "Mesh Policy", proto: "mTLS + Circuit Breaker", bi: true, inP: "SPIFFE cert + retry budget", outP: "Encrypted east-west transport", desc: "Service Mesh enforces mTLS and resilience policies on Order Service" },
      { a: 2, b: 7, flow: "CQRS Projection", proto: "Async Materialize", bi: false, inP: "Ordered domain state events", outP: "Updated search/read projection", desc: "Event Broker populates denormalized CQRS Read Store asynchronously" },
      { a: 3, b: 8, flow: "Dedup Check", proto: "Atomic Key Lock", bi: true, inP: "Incoming eventIdempotencyKey", outP: "First-seen grant / duplicate skip", desc: "Payment/Fulfillment Services verify uniqueness against Idempotency Ledger" },
      { a: 0, b: 9, flow: "Trace Root Span", proto: "W3C TraceContext", bi: false, inP: "Root trace ID, latency & status", outP: "Service dependency map update", desc: "API Gateway emits root distributed traces to Fitness & Trace Bus" },
      { a: 2, b: 9, flow: "Async Span Link", proto: "OTLP Event Trace", bi: false, inP: "Producer-consumer trace links", outP: "End-to-end saga visibility", desc: "Event Broker links async pub/sub hops in Fitness & Trace Bus" }
    ]
  },
  {
    id: "arch_microkernel_platform",
    disc: "Architecture",
    title: "Micro-Kernel Extensible Plugin Platform",
    brief: "Design a stable minimal core runtime hosting versioned third-party plugins through strict capability contracts, WASM sandboxing, and lifecycle isolation.",
    takeaways: [
      "Keeping the core kernel minimal and contract-driven lets product teams ship features via plugins without risky core deploys.",
      "WASM/process sandboxing prevents a buggy third-party extension from crashing the host kernel or stealing secrets.",
      "Semantic extension contracts allow core upgrades without breaking existing plugin ecosystems."
    ],
    nodes: [
      { role: "Host Shell", plane: "edge", col: 0, row: 1, name: "Host UI & Command Shell", tech: "Desktop / Web / CLI Shell", icon: "arch", protocol: "Command Dispatch / Events", desc: "User-facing host workspace exposing extension points, menus, and command palettes." },
      { role: "Core Kernel", plane: "arch", col: 1.1, row: 1, name: "Minimal Micro-Kernel Runtime", tech: "Stable Lifecycle Engine", icon: "arch", protocol: "Extension Point Hooks", desc: "Thin, ultra-stable core managing plugin activation, dependency resolution, and lifecycle hooks." },
      { role: "Plugin Registry", plane: "data", col: 2.2, row: 0.4, name: "Signed Plugin Manifest Registry", tech: "Versioned Extension Marketplace", icon: "db", protocol: "SemVer + Cryptographic Sig", desc: "Catalogs signed plugin bundles, declared API versions, and capability permission manifests." },
      { role: "Plugin Sandbox", plane: "security", col: 2.2, row: 1.7, name: "WASM / Isolated Plugin Host", tech: "WebAssembly / Worker Isolate", icon: "sec", protocol: "Memory-Safe IPC / Quota", desc: "Runs untrusted or third-party plugins in memory-capped isolates with explicit host-function bridges." },
      { role: "Contract SDK", plane: "arch", col: 1.1, row: 0.1, name: "Versioned Extension Contract API", tech: "WIT / TypeScript Stable ABI", icon: "arch", protocol: "Backward-Compat Interface", desc: "Defines narrow, versioned host interfaces so plugins never depend on private kernel internals." },
      { role: "Capability Gate", plane: "security", col: 3.1, row: 1.7, name: "Least-Privilege Capability Broker", tech: "Fine-Grained Permission ACL", icon: "sec", protocol: "Scoped Token Grant", desc: "Approves or denies plugin requests for network, filesystem, or workspace data per manifest." },
      { role: "Event Bus", plane: "arch", col: 3.1, row: 0.5, name: "Internal Extension Event Bus", tech: "Typed In-Process Pub/Sub", icon: "hub", protocol: "Typed Event Contract", desc: "Allows loosely coupled plugins to subscribe to workspace events without importing each other." },
      { role: "State Store", plane: "data", col: 1.1, row: 2.3, name: "Namespaced Plugin State Store", tech: "Per-Plugin KV Storage", icon: "db", protocol: "Quota-Capped Scoped KV", desc: "Persists plugin settings inside isolated namespaces so extensions cannot corrupt peer data." },
      { role: "Compat Harness", plane: "test", col: 2.2, row: 2.6, name: "Plugin Compatibility Test Matrix", tech: "Contract Conformance Suite", icon: "test", protocol: "ABI & Fuzz Verification", desc: "Validates plugin manifests, memory ceilings, and ABI compatibility prior to marketplace publish." },
      { role: "Crash Watchdog", plane: "obs", col: 0.1, row: 2.2, name: "Plugin Health & Crash Watchdog", tech: "CPU/Mem Guard + Telemetry", icon: "obs", protocol: "Auto-Disable Circuit Breaker", desc: "Detects misbehaving plugins exceeding CPU/memory budgets and cleanly disables them without host downtime." }
    ],
    antiPatterns: [
      { name: "Direct Kernel Global Mutation", tech: "Monkey-Patching Core Objects", icon: "spaghetti", desc: "Allows plugins to import and mutate private internal kernel memory and prototypes directly.", risk: "Turns every minor core bugfix into a mass breakage across third-party extensions." },
      { name: "In-Process Unsandboxed Eval", tech: "Arbitrary Native Load", icon: "sticky", desc: "Loads community plugins into the main thread with unrestricted OS filesystem and env-var access.", risk: "A single malicious or buggy plugin steals host credentials or crashes the entire application." },
      { name: "Bloated Monolithic Kernel", tech: "Hardcoded Feature Flags", icon: "floppy", desc: "Embeds every customer-specific workflow directly into the core kernel instead of extension points.", risk: "Destroys kernel stability, bloats release cycles, and defeats the micro-kernel pattern." },
      { name: "Circular Plugin Imports", tech: "Tight Peer-to-Peer Coupling", icon: "rotary", desc: "Lets plugins directly call each other's undocumented internals instead of using typed bus events.", risk: "Creates unresolvable activation deadlocks and cascading load failures." }
    ],
    edges: [
      { a: 0, b: 1, flow: "Host Command", proto: "Typed Host Dispatch", bi: true, inP: "User command & UI extension slot", outP: "Rendered plugin contribution", desc: "Host Shell delegates extension lifecycle and commands to Core Kernel" },
      { a: 1, b: 2, flow: "Manifest Resolve", proto: "SemVer + Sig Verify", bi: true, inP: "Requested plugin ID & ABI range", outP: "Verified signed bundle + perms", desc: "Core Kernel verifies and fetches plugin bundles from Plugin Registry" },
      { a: 1, b: 3, flow: "Isolated Activation", proto: "WASM / IPC Bridge", bi: true, inP: "Lifecycle hook + sandbox quota", outP: "Plugin response / status", desc: "Core Kernel activates and communicates with extensions inside Plugin Sandbox" },
      { a: 4, b: 1, flow: "ABI Definition", proto: "Stable Interface Spec", bi: false, inP: "Versioned host contract exports", outP: "Validated kernel bindings", desc: "Extension Contract SDK binds stable interfaces onto Core Kernel" },
      { a: 3, b: 5, flow: "Permission Check", proto: "Capability Broker", bi: true, inP: "Requested FS/net capability", outP: "Scoped grant or deny", desc: "Plugin Sandbox checks every privileged operation via Capability Broker" },
      { a: 3, b: 6, flow: "Decoupled Events", proto: "Typed Pub/Sub", bi: true, inP: "Published extension event", outP: "Subscribed workspace updates", desc: "Sandboxed plugins communicate indirectly through Internal Event Bus" },
      { a: 3, b: 7, flow: "Scoped Storage", proto: "Namespaced KV", bi: true, inP: "Plugin-prefixed state key", outP: "Isolated config value", desc: "Plugin Sandbox reads/writes isolated settings in Namespaced State Store" },
      { a: 8, b: 2, flow: "Publish Gate", proto: "ABI Conformance Check", bi: false, inP: "Fuzz, memory & contract results", outP: "Approved marketplace listing", desc: "Compatibility Harness gates plugin publication into Plugin Registry" },
      { a: 3, b: 9, flow: "Resource Watchdog", proto: "CPU/Mem Heartbeat", bi: true, inP: "Isolate heap & tick metrics", outP: "Quarantine / disable signal", desc: "Crash Watchdog monitors Plugin Sandbox health and isolates runaway code" }
    ]
  },
  {
    id: "arch_togaf_strangler",
    disc: "Architecture",
    title: "TOGAF Governance & Strangler-Fig Modernization",
    brief: "Incrementally modernize a mission-critical legacy core using a Strangler-Fig routing facade, anti-corruption layer, TOGAF ADM governance, and parity shadowing.",
    takeaways: [
      "A Strangler-Fig facade shifts traffic slice-by-slice from legacy to modern services without risky big-bang cutovers.",
      "Anti-corruption layers shield new domain models from legacy COBOL/SOAP schemas and leaky canonical formats.",
      "Automated architecture fitness gates enforce TOGAF principles continuously rather than via slow manual slides."
    ],
    nodes: [
      { role: "Strangler Facade", plane: "edge", col: 0, row: 1, name: "Strangler-Fig Routing Facade", tech: "Envoy / Kong Traffic Split", icon: "hub", protocol: "Path & Canary Routing", desc: "Intercepts client traffic and incrementally routes migrated capabilities to modern services while keeping legacy live." },
      { role: "Modern Domain", plane: "compute", col: 1.4, row: 0.4, name: "Modern Cloud-Native Services", tech: "Bounded Microservices", icon: "arch", protocol: "Clean REST/gRPC Domain", desc: "Newly carved domain services built with modern persistence, automated tests, and clean domain models." },
      { role: "Anti-Corrupt ACL", plane: "arch", col: 1.4, row: 1.7, name: "Anti-Corruption & SOA Adapter", tech: "Canonical Mediation Layer", icon: "arch", protocol: "SOAP/MQ <-> JSON/gRPC", desc: "Translates legacy mainframe/ESB contracts and error codes so legacy quirks never leak into new services." },
      { role: "Legacy Core", plane: "data", col: 2.6, row: 1.7, name: "Legacy Monolith / Mainframe", tech: "Existing ERP / SOAP Core", icon: "db", protocol: "SOAP / IBM MQ / Batch", desc: "Mission-critical legacy system kept stable and gradually shrunk as capabilities move to modern domains." },
      { role: "Parity Shadow", plane: "test", col: 2.6, row: 0.4, name: "Dual-Run Parity Diff Engine", tech: "Shadow Traffic Comparator", icon: "test", protocol: "Async Response Diff", desc: "Mirrors live requests to both legacy and modern paths, comparing outputs before flipping write authority." },
      { role: "TOGAF Repo", plane: "arch", col: 0.2, row: 0.1, name: "TOGAF ADM & Capability Repo", tech: "LeanIX / ADR Git Repo", icon: "arch", protocol: "Baseline -> Target Map", desc: "Tracks business capabilities, target architecture principles, ADRs, and migration wave dependencies." },
      { role: "ARB Fitness Gate", plane: "cicd", col: 1.4, row: 2.5, name: "Automated ARB Fitness Gate", tech: "OPA / ArchUnit CI Check", icon: "cicd", protocol: "NFR & ADR Policy Check", desc: "Continuously enforces architecture principles (encryption, SLAs, contract tests) inside CI pipelines." },
      { role: "CDC Sync Bridge", plane: "data", col: 2.6, row: 2.5, name: "Bidirectional Coexistence CDC", tech: "Debezium / Mainframe CDC", icon: "db", protocol: "Ordered State Sync", desc: "Keeps data synchronized during migration coexistence windows without requiring dual-write app hacks." },
      { role: "Contract Catalog", plane: "arch", col: 0.2, row: 2.2, name: "Enterprise API & Event Catalog", tech: "Backstage / OpenAPI Hub", icon: "arch", protocol: "Discoverable Specs", desc: "Publishes owned service APIs, SLAs, and deprecation timelines across legacy and modern teams." },
      { role: "Migration KPI", plane: "obs", col: 3.3, row: 1.0, name: "Migration Cutover Telemetry", tech: "SLO & Error-Budget Board", icon: "obs", protocol: "Parity % + Cutover SLO", desc: "Tracks % traffic migrated, parity match rate, and legacy MIPS/cost retirement milestones." }
    ],
    antiPatterns: [
      { name: "Big-Bang Weekend Rewrite", tech: "2-Year Freeze + Hard Cut", icon: "spaghetti", desc: "Freezes business features for 18 months and switches 100% of traffic to an unverified rewrite in one weekend.", risk: "Historically fails with catastrophic rollback outages and missed edge cases hidden in legacy behavior." },
      { name: "Leaky Legacy Schema Copy", tech: "Copy-Paste Mainframe Tables", icon: "sticky", desc: "Clones cryptic 30-year-old fixed-width legacy column names directly into the new microservice APIs.", risk: "Perpetuates legacy technical debt into the new platform and defeats domain modernization." },
      { name: "Static Slide-Deck Governance", tech: "Annual PDF Review Board", icon: "fax", desc: "Relies on quarterly PowerPoint reviews detached from live CI pipelines and runtime contracts.", risk: "Creates slow approval bottlenecks while real production deployments drift silently from standards." },
      { name: "Uncoordinated Dual-Write Hack", tech: "Best-Effort Double Insert", icon: "floppy", desc: "Writes customer updates to both legacy and new databases inside UI code without CDC or reconciliation.", risk: "Produces silent data divergence between legacy billing and modern fulfillment records." }
    ],
    edges: [
      { a: 0, b: 1, flow: "Migrated Traffic", proto: "Canary Route Rule", bi: true, inP: "Modernized capability requests", outP: "Cloud-native service response", desc: "Strangler Facade routes migrated endpoints directly to Modern Services" },
      { a: 0, b: 2, flow: "Legacy Route", proto: "Mediated REST -> SOAP", bi: true, inP: "Unmigrated endpoint requests", outP: "Normalized legacy response", desc: "Strangler Facade routes unmigrated traffic cleanly through Anti-Corruption Layer" },
      { a: 2, b: 3, flow: "Legacy Mediation", proto: "SOAP / MQ Adapter", bi: true, inP: "Translated legacy command", outP: "Mainframe/ERP payload", desc: "Anti-Corruption Adapter bridges modern protocols to Legacy Core" },
      { a: 1, b: 2, flow: "Coexistence Call", proto: "Clean Domain Contract", bi: true, inP: "Bounded lookup to legacy domain", outP: "Translated domain DTO", desc: "Modern Services isolate legacy dependencies behind Anti-Corruption Layer" },
      { a: 0, b: 4, flow: "Shadow Mirror", proto: "Async Traffic Fork", bi: false, inP: "Mirrored live prod request", outP: "Shadow run trigger", desc: "Strangler Facade mirrors live requests into Dual-Run Parity Diff Engine" },
      { a: 4, b: 1, flow: "Parity Probe", proto: "Read-Only Compare", bi: true, inP: "Mirrored request payload", outP: "Modern output for diffing", desc: "Parity Diff Engine compares Modern Service responses against legacy output" },
      { a: 5, b: 1, unless: 6, flow: "ADM Governance", proto: "Target Principles & ADRs", bi: false, inP: "Target capability & NFR rules", outP: "Aligned domain blueprint", desc: "TOGAF Repo aligns Modern Domain Services directly when ARB Gate is omitted" },
      { a: 5, b: 6, flow: "ADM Principles", proto: "Executable Policy", bi: false, inP: "Target capability & NFR rules", outP: "Automated CI compliance check", desc: "TOGAF Repo translates governance principles into Automated ARB Fitness Gate" },
      { a: 6, b: 1, flow: "Fitness Gate", proto: "CI/CD Compliance", bi: false, inP: "ArchUnit / ADR / SLA verification", outP: "Release approval or block", desc: "ARB Fitness Gate verifies Modern Services meet target NFR standards" },
      { a: 3, b: 7, flow: "Coexistence CDC", proto: "WAL / Change Capture", bi: true, inP: "Legacy state mutations", outP: "Synced coexistence state", desc: "CDC Bridge synchronizes legacy data safely during migration waves" },
      { a: 7, b: 1, flow: "Domain Sync", proto: "Idempotent Event Feed", bi: false, inP: "Normalized state deltas", outP: "Synced modern DB ACK", desc: "CDC Bridge feeds synchronized state into Modern Domain Services" },
      { a: 8, b: 0, flow: "Route Spec", proto: "OpenAPI Contract Map", bi: false, inP: "Owned endpoint version map", outP: "Validated facade routing table", desc: "Enterprise API Catalog informs Strangler Facade route ownership" },
      { a: 4, b: 9, flow: "Parity Score", proto: "Diff Match Telemetry", bi: false, inP: "Response match % & latency delta", outP: "Cutover readiness KPI", desc: "Parity Diff Engine reports cutover confidence to Migration Telemetry" }
    ]
  }
];
