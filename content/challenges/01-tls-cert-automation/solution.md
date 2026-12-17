# Challenge 01: TLS Certificate Automation 🔐

Goal: Deploy an almost fully automated solution for issuing and renewing TLS certificates in a Kubernetes cluster using **ArgoCD** and **Helm**.

### Steps
1. All resources set up [ArgoCD](https://github.com/danielnegreiros/thinking-tech/blob/main/deployment/argocd/values.yaml)
2. Install and configure [Vault](https://github.com/danielnegreiros/thinking-tech/blob/main/deployment/applications/namespaces/security/vault/values.yaml)
3. Install and configure [vault-auto-unlocker](https://github.com/danielnegreiros/thinking-tech/blob/main/deployment/applications/namespaces/security/vault/templates/vault-manager-config.yaml)
4. Install and configure [external-secrets-operator](https://github.com/danielnegreiros/thinking-tech/blob/main/deployment/applications/namespaces/security/external-secrets-operator/templates/cluster-secret-store-vault.yaml)
5. Install and configure [CertManager](https://github.com/danielnegreiros/thinking-tech/blob/main/deployment/applications/namespaces/security/cert-manager/templates/ingress-tls.yaml)
6. Install and configure Nginx [Ingress Controller](https://github.com/danielnegreiros/thinking-tech/blob/main/deployment/applications/namespaces/networking/ingress-nginx/values.yaml)
7. Create a Domain in Cloudflare and generate API Token (Manual process)
8. Update API Token in deployed Vault
9. Create [Ingress](https://github.com/danielnegreiros/thinking-tech/blob/main/deployment/applications/namespaces/networking/ingress-nginx/templates/argo.ingress.yml) to make use of the certificates


### Why these components

- **ArgoCD** is the GitOps control plane for this environment. It continuously reconciles the applications and configuration stored in Git, keeping deployments repeatable and easier to update or recover.

- **Vault** provides a secure central location for sensitive values such as API tokens and application credentials. It also supports controlled access through authentication and policies instead of storing secrets directly in manifests.

- **vault-auto-unlocker** performs the post-startup setup required by this development environment. It automatically unseals Vault after a restart and can initialize Vault, generate random secrets, and create the policies and supporting configuration needed for the applications to use it.

- **External Secrets Operator** reads secrets from Vault and synchronizes them into native Kubernetes `Secret` resources. Applications and operators can then consume Kubernetes-native credentials without handling Vault authentication or secrets directly.

- **cert-manager** manages the complete certificate lifecycle, including issuance, renewal, and rotation. It integrates with Let's Encrypt and Cloudflare DNS to request trusted certificates for a domain that you own, avoiding manual certificate generation and renewal.

- **The NGINX Ingress Controller** provides the entry point for HTTP and HTTPS traffic into the Kubernetes cluster. It receives requests at a cluster or externally reachable IP, evaluates configured Ingress resources, and routes traffic to the appropriate applications.

- **Ingress resources** connect a public or owned domain name to an internal Kubernetes Service and select the certificate issued for that hostname. Together with cert-manager and the Ingress Controller, they provide HTTPS connectivity for applications through a stable domain endpoint.

- **Cloudflare** manages authoritative DNS for the owned domain. cert-manager uses a Cloudflare API token to create and remove DNS challenge records automatically, proving domain ownership to Let's Encrypt without exposing the token in Kubernetes manifests.



![Diagram](../imgs/01-tls-cert-automation.01.png)


### Results

You should see that your browser has accepted the valid TLS certificate.

![TLS](../imgs/tls-browser.png)

