---
title: Kube-bench Findings Pipeline
date: 2026-12-17
summary: Collect kube-bench findings, persist them in PostgreSQL, and prepare Grafana-ready security visualization.
category: Challenges
cover: images/challenges/02-sec-01.png  
tags:
  - Kubernetes
  - kube-bench
  - PostgreSQL
  - Grafana
  - CronJob
  - Security
draft: false
---

### Problem Statement
We need an application that collects **kube-bench** findings, stores them in a database, and makes them available for visualization in **Grafana**.

### Context / Use Case

Refer to [local setup](https://github.com/danielnegreiros/thinking-tech/blob/main/content/articles/local_setup.md) for checking environment in which this solution is deployed

Currently, kube-bench results are stored as raw logs, which makes it hard to query or track security posture over time.  
A small service should parse kube-bench JSON output, persist it, and provide a data source for dashboards and alerts.

### Tools & Constraints
- Kubernetes-native solution (CronJob + Service).
- kube-bench JSON mode as the input.
- Database: Postgres (default) or compatible.
- Grafana dashboards for visualization.
- Helm chart for deployment and GitOps compatibility.

### Acceptance Criteria
- [x] CronJob runs kube-bench and sends JSON to the service.
- [x] Service parses results, saves them to DB, and exposes an API or metrics.
- [x] Sample Grafana dashboard to show pass/warn/fail trends.
- [x] Helm chart & docs for installation and configuration.
- [x] Documentation
