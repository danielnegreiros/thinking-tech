---
title: TLS Certificate Automation
date: 2026-12-17
summary: Automate publicly trusted TLS issuance and renewal for Kubernetes workloads with cert-manager and Cloudflare.
category: Challenges
cover: images/challenges/01-tls-cert-automation.01.png
tags:
  - Kubernetes
  - TLS
  - cert-manager
  - Cloudflare
  - ArgoCD
  - Vault
draft: false
---

### Problem Statement
Automate the issuance and renewal of TLS certificates for services in a Kubernetes cluster, integrating with **Cloudflare** as the DNS provider.

### Context / Use Case

Refer to [local setup](https://github.com/danielnegreiros/thinking-tech/blob/main/content/articles/local_setup.md) for checking environment in which this solution is deployed

We want to serve web apps over HTTPS with **publicly trusted certificates**.  
Cloudflare is already set up (DNS zones, API token), and we aim to leverage:
- `cert-manager` for certificate lifecycle
- `Vault` for storing secrets and CA integration
- `external-secrets-operator` for syncing secrets from Vault into Kubernetes
- an `ingress-controller` (e.g., NGINX or Traefik) to expose apps with valid TLS

### Tools & Constraints
- Kubernetes cluster with ArgoCD for GitOps deployments  
- Cloudflare account with API token already configured (setup is out of scope)  
- Vault for secrets management  
- external-secrets-operator to fetch secrets from Vault  
- cert-manager for requesting/renewing certs via Cloudflare DNS challenge  
- An ingress controller to route browser traffic over HTTPS  

### Acceptance Criteria
- [x] A Helm-based deployment that installs and configures:
  - cert-manager with Cloudflare DNS solver
  - a ClusterIssuer/Issuer configured to use Cloudflare
  - external-secrets-operator with proper Vault sync
  - an ingress-controller to serve a sample app
- [x] Certificates are issued automatically and are trusted by major browsers.
- [x] Renewals happen automatically without manual intervention.
- [x] Documentation includes step-by-step instructions and troubleshooting tips.

### Additional Info
- Cloudflare setup (DNS zone, API token) is handled externally.
- Provide example manifests or Helm values for:
  - ClusterIssuer configuration
  - ExternalSecret linking Vault secret → cert-manager Cloudflare API token
  - Ingress resource demonstrating valid HTTPS.
- Consider GitOps deployment with ArgoCD for end-to-end automation.
