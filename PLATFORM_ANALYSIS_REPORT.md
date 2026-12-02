# Azure Portal Simulation Platform — Technical Audit & Implementation Roadmap

**Date:** May 29, 2026  
**Analyst:** Senior Azure Portal UX Architect  
**Project:** React + TypeScript + Vite — Azure Portal Simulator  
**Repository:** https://github.com/kermaouimarouane171-cmd/portail-azure-webapp

---

## 1. Current Project Structure Analysis

### File Organization

```
src/
  App.tsx                    ← 560-line monolith: routing + shell + all nav logic
  main.tsx                   ← standard Vite entry
  context/
    AzurePortalContext.tsx   ← comprehensive state management (900+ lines)
  lib/
    simulator.ts             ← types + seed data + constants (600+ lines)
  pages/
    shared.tsx               ← 400+ lines of shared UI primitives
    [25 page files]          ← individual resource list + detail views
```

### What Currently Works Well

| Area | Status |
|---|---|
| Dark-themed Azure-like visual design | ✅ |
| 25+ resource type pages | ✅ |
| Context-based global state | ✅ |
| VM creation wizard (7 tabs) | ✅ |
| Activity log, Cost Management, Monitor | ✅ |
| Tutorial/Learning path system | ✅ |
| Notifications + Toasts | ✅ |
| Search with filters | ✅ |
| Favorites system | ✅ |
| localStorage persistence | ✅ |
| Routing via React Router v7 | ✅ |

---

## 2. Current UI/UX Gaps vs Real Azure Portal

| Real Azure Portal Feature | Current State | Gap Severity |
|---|---|---|
| **Blade layout** (sliding right panels) | Not implemented | HIGH |
| **Command bar** (top of each blade) | Embedded per page inconsistently | MEDIUM |
| **Breadcrumbs** | Present but basic | LOW |
| **Help panel** (context-sensitive ? button) | Not implemented | MEDIUM |
| **Cloud Shell simulation** | Not implemented | MEDIUM |
| **Portal settings panel** | Not implemented | LOW |
| **Resource lock indicators** | Not implemented | LOW |
| **Tag inheritance** | Not implemented | LOW |
| **Subscription filter** in top bar | Not implemented | MEDIUM |
| **"+ Create a resource"** global button | Not implemented | HIGH |
| **Resource health indicators** | Not implemented | MEDIUM |
| **Cost estimate** during creation | Not implemented | HIGH |
| **Validation feedback** inline in wizard | Not implemented | HIGH |
| **Review + Create validation errors** | Not implemented | HIGH |
| **Security score per resource** | Not implemented | HIGH |
| **Deployment history per resource** | Not implemented | HIGH |
| **Resource group deployment view** | Not implemented | HIGH |

---

## 3. Missing Azure Portal Concepts

### 3.1 Deployment Model
Azure tracks every resource creation as a **Deployment** with:
- A deployment name and ID
- Operations list (each ARM operation)
- Duration and timestamps
- Inputs (template parameters)
- Outputs (generated values)
- Error codes and messages

**Current state:** Zero deployment tracking. Resources appear instantly without any audit trail.

### 3.2 ARM Template / Bicep Export
Azure allows exporting any resource or resource group as ARM JSON or Bicep. This is a critical learning feature for the simulation platform.

**Current state:** Not implemented.

### 3.3 IAM / RBAC
Azure has a full Role-Based Access Control system with:
- Role assignments at subscription/resource group/resource scope
- Built-in vs custom roles
- Deny assignments
- Privileged Identity Management (PIM)

**Current state:** Basic role assignment UI exists but no scope hierarchy, no deny assignments, no PIM simulation.

### 3.4 Policy & Compliance
Azure Policy enforces governance rules (naming, tags, allowed regions, etc.).

**Current state:** Not implemented.

### 3.5 Resource Health
Every Azure resource has a **Resource Health** blade showing availability history.

**Current state:** Not implemented.

### 3.6 Locks
Azure resources can be locked (Read-only or Delete-lock).

**Current state:** Not implemented.

### 3.7 Diagnostic Settings
Azure resources send logs to Log Analytics, Storage Accounts, or Event Hubs.

**Current state:** Basic toggle UI exists but no log data, no queries.

---

## 4. Missing Resource Creation Flows

### 4.1 Standard Azure Wizard Structure
Every Azure resource wizard should follow:
```
Basics → [Resource-specific tabs] → Networking → Security → Monitoring → Tags → Review + Create
```

**Current state:**
- VM wizard has 7 tabs but lacks Security tab and cost estimation
- Storage, VNet, SQL, CosmosDB wizards are minimal
- No shared wizard foundation—each page has its own implementation
- No inline validation during form entry
- No estimated cost display
- No Validation summary before creation

### 4.2 Missing Security Tab
The Security tab should ask about:
- Authentication method (SSH key vs password for VMs)
- Just-in-time access
- Network access policy
- Defender for Cloud integration

**Current state:** Not implemented.

### 4.3 Missing Monitoring Tab
The Monitoring tab should configure:
- Azure Monitor Insights
- Diagnostic settings destination
- Alert rules

**Current state:** Only a checkbox exists.

---

## 5. Missing Deployment Tracking Features

### 5.1 No Deployment Session
When a user creates a resource, there should be:
- A `DeploymentSession` created with a unique ID
- Timestamped `DeploymentStep` entries for each operation
- The full form input captured for audit
- A `DeploymentReport` generated after completion

### 5.2 No Deployment History per Resource
Each resource's detail page should have a **Deployments** tab showing:
- All deployments that created/modified this resource
- Inputs, outputs, duration, status per deployment

### 5.3 No Real-Time Simulation
The current deployment simulation is a simple spinner (3 stages, ~3 seconds).

**Missing:**
- Named stages: "Validating template", "Creating NIC", "Creating OS disk", "Attaching NSG"
- Duration variance per step type
- Failure simulation at specific steps
- Warning injection at networking or security steps

---

## 6. Missing Validation and Reporting System

### 6.1 Security Validation Rules (not implemented)

| Rule | Resource Type | Severity |
|---|---|---|
| Public IP attached without justification | VM | HIGH |
| SSH port open to 0.0.0.0/0 | VM | CRITICAL |
| RDP port open to 0.0.0.0/0 | VM | CRITICAL |
| No NSG configured | VM, VNet Subnet | HIGH |
| Monitoring disabled | VM, App Service | MEDIUM |
| Backup disabled | VM, SQL DB | MEDIUM |
| FTP deployment source | App Service | HIGH |
| Database in public subnet | SQL DB, CosmosDB | HIGH |
| Public blob access enabled | Storage Account | HIGH |
| HTTPS-only not enforced | App Service, Storage | MEDIUM |
| Weak naming convention | All resources | LOW |
| Missing owner/environment tags | All resources | LOW |
| Missing diagnostic logs | All resources | MEDIUM |
| No RBAC configured | All resources | MEDIUM |
| Overpriced VM size for workload | VM | LOW (cost) |
| LRS redundancy for production | Storage, SQL | MEDIUM |
| Poor region choice | All resources | LOW |

### 6.2 Cost Estimation (not implemented)
- Estimated monthly cost per selected configuration
- Cost comparison between options

---

## 7. Missing AI Analysis Architecture

### 7.1 What "AI Analysis" means in this simulation
Since this is an offline simulation (no real AI API), the "AI Analysis" will be:
- A deterministic rule-based engine
- Generates human-readable explanations from findings
- Categorizes findings with severity scores
- Calculates an overall deployment score
- Generates beginner-friendly learning explanations
- Generates corrected CLI/Bicep/Terraform examples

### 7.2 Missing Components
- `DeploymentAuditor` — orchestrates validation + report generation
- `ScoreCalculator` — weights findings by severity
- `ExplanationGenerator` — maps findings to human text
- `TemplateGenerator` — produces CLI/Bicep/Terraform snippets
- `AiAnalysisPanel` React component — renders the analysis

---

## 8. Component Duplication & Architecture Problems

### 8.1 Monolithic App.tsx
`App.tsx` contains: TopBar, Sidebar, Breadcrumb, SearchModal, NotificationsPanel, TutorialPanel, ToastContainer, and all Routes.  
**Problem:** None of these are exportable/reusable. Testing is impossible.

### 8.2 Wizard Duplication
Every resource type has its own embedded wizard modal. The structure is identical (tabs, deploy button, spinner, navigate). This is ~50% duplicated code across 10+ pages.

### 8.3 StatusBadge
`StatusBadge` exists in `shared.tsx` but App.tsx has its own inline status logic too.

### 8.4 Table Pattern Repeated
Every page list renders a near-identical `<table>` pattern with columns, loading, empty states. No generic `ResourceTable` component exists.

### 8.5 Missing Index Files
No `index.ts` barrel exports in any directory—makes imports verbose and error-prone.

---

## 9. Recommended New Architecture

```
src/
  types/
    deployment.ts          ← deployment session + finding types
  lib/
    simulator.ts           ← EXISTING (add deploymentSessions to state)
    deploymentEngine.ts    ← NEW: startSession, runValidation, generateReport
    validationRules.ts     ← NEW: per-resource-type rule sets
  context/
    AzurePortalContext.tsx ← EXISTING
    DeploymentContext.tsx  ← NEW: deployment session state + methods
  components/
    shell/                 ← NEW reusable shell components
      AzureTopBar.tsx
      AzureSidebar.tsx
      AzureBreadcrumb.tsx
      AzureCommandBar.tsx
      AzureBladeLayout.tsx
      HelpPanel.tsx
    ui/                    ← NEW shared UI primitives
      ResourceTable.tsx
      InfoTooltip.tsx
    deployment/            ← NEW deployment-specific components
      CreateResourceWizard.tsx
      DeploymentTimeline.tsx
      AiAnalysisPanel.tsx
  pages/
    [EXISTING pages]       ← unchanged
    DeploymentReportPage.tsx   ← NEW
    DeploymentsListPage.tsx    ← NEW
```

---

## 10. Required New Components

| Component | Path | Purpose |
|---|---|---|
| `AzureTopBar` | components/shell/ | Reusable top navigation bar |
| `AzureSidebar` | components/shell/ | Reusable collapsible sidebar |
| `AzureBreadcrumb` | components/shell/ | Smart breadcrumb with route resolution |
| `AzureCommandBar` | components/shell/ | Action toolbar above resource content |
| `AzureBladeLayout` | components/shell/ | Blade pattern with optional right panel |
| `HelpPanel` | components/shell/ | Context-sensitive help slide-in |
| `ResourceTable` | components/ui/ | Generic typed sortable/filterable table |
| `InfoTooltip` | components/ui/ | Hover tooltip with help text |
| `CreateResourceWizard` | components/deployment/ | Full tracked resource creation wizard |
| `DeploymentTimeline` | components/deployment/ | Step-by-step deployment visualizer |
| `AiAnalysisPanel` | components/deployment/ | AI-generated findings and score |
| `DeploymentReportPage` | pages/ | Full deployment audit report page |
| `DeploymentsListPage` | pages/ | List of all deployment sessions |

---

## 11. Required New TypeScript Types

```typescript
// types/deployment.ts
type RiskSeverity = 'Critical' | 'High' | 'Medium' | 'Low' | 'Info'
type FindingCategory = 'Security' | 'Networking' | 'Cost' | 'Reliability' | 'Performance' | 'Governance'
type DeploymentStepStatus = 'pending' | 'running' | 'succeeded' | 'failed' | 'warning'
type DeploymentStatus = 'running' | 'succeeded' | 'failed' | 'cancelled'

interface DeploymentFinding { ... }
interface DeploymentStep { ... }
interface ResourceConfiguration { ... }
interface DeploymentSession { ... }
interface ScoreBreakdown { ... }
interface DeploymentReport { ... }
```

---

## 12. Required Data Models

### DeploymentSession
```
id, sessionName, startedAt, completedAt, status,
userId, resource (full config), steps[], findings[], score, report?
```

### DeploymentFinding
```
id, ruleId, severity, category, title, description,
impact, recommendation, field, currentValue, cliExample, bicepExample
```

### DeploymentReport
```
sessionId, generatedAt, resourceName, resourceType,
scoreBreakdown (security/networking/cost/reliability/governance),
totalFindings, criticalCount, highCount, ...
summary, whatUserDid[], whatWentWrong[], positiveActions[],
findings[], learningNotes[], estimatedMonthlyCost
```

---

## 13. Required Validation Rules

### Virtual Machine
1. `publicIp !== 'None'` → HIGH — Public IP exposes VM to internet
2. `nicSecurityGroup === ''` → CRITICAL — No NSG = no firewall
3. `!monitoring` → MEDIUM — No visibility into VM health
4. `!backup` → MEDIUM — No recovery point for VM disk
5. `size.includes('E4') || size.includes('D8')` → LOW (cost) — Expensive size selected
6. `tags.length === 0` → LOW — Missing resource tags (governance)
7. `!encryption` → HIGH — Disk not encrypted at rest
8. `size === 'Standard_D4s_v5' && !monitoring` → MEDIUM — Large VM without monitoring

### Storage Account
1. `redundancy === 'LRS'` → MEDIUM — No geo-redundancy
2. `tags.length === 0` → LOW — Missing tags
3. `performance === 'Standard' && workloadType === 'production'` → LOW — Consider Premium

### Virtual Network
1. No subnets defined → HIGH — Empty VNet cannot host resources
2. `addressSpace` covers /8 or /16 without subnets → LOW — Over-allocated space
3. `tags.length === 0` → LOW — Missing tags

### SQL Database
1. `backupRedundancy === 'LRS'` → MEDIUM — Geo-restore not available
2. `password.length < 12` → HIGH — Weak admin password
3. `tags.length === 0` → LOW — Missing tags
4. Not in private endpoint → HIGH — Database publicly accessible

### App Service
1. `deploymentSource === 'FTP'` → HIGH — FTP is insecure protocol
2. `tags.length === 0` → LOW — Missing tags
3. No alert rule configured → MEDIUM — No monitoring coverage

---

## 14. Step-by-Step Implementation Roadmap

### Phase 1 — Foundation (Current)
1. ✅ Create `PLATFORM_ANALYSIS_REPORT.md`
2. Create `src/types/deployment.ts`
3. Create `src/lib/validationRules.ts`
4. Create `src/lib/deploymentEngine.ts`
5. Create `src/context/DeploymentContext.tsx`
6. Create shell components (TopBar, Sidebar, Breadcrumb, CommandBar, BladeLayout, HelpPanel)
7. Create UI components (ResourceTable, InfoTooltip)
8. Create deployment components (CreateResourceWizard, DeploymentTimeline, AiAnalysisPanel)
9. Create new pages (DeploymentReportPage, DeploymentsListPage)
10. Add new routes to App.tsx without touching existing routes

### Phase 2 — Wizard Enhancement
- Add Security tab to all wizards
- Add Monitoring tab with Log Analytics workspace selection
- Add cost estimation per configuration
- Integrate deployment engine with existing VM/Storage/SQL wizards
- Add "view deployment" button after resource creation

### Phase 3 — Resource Enhancement
- Add Deployments tab to all detail pages
- Add Resource Health simulation
- Add ARM template export
- Add resource lock support
- Add Policy compliance scoring

### Phase 4 — Advanced Simulation
- Cloud Shell simulation (bash commands that affect simulator state)
- Portal Settings panel
- Diagnostic logs viewer
- Log Analytics query editor (simulated)
- Network topology diagram

### Phase 5 — Reporting & Learning
- Full deployment report PDF export
- Comparison reports (before/after fix)
- Interactive learning mode with guided walkthroughs
- Challenge mode (deploy intentionally insecure setup, then fix it)

---

## 15. Risk Analysis Before Implementation

| Risk | Impact | Mitigation |
|---|---|---|
| Breaking existing routes | HIGH | Create all new components in new directories; only add routes to App.tsx, never remove |
| TypeScript build errors from complex generics | MEDIUM | Use explicit types, avoid complex inferred generics in table component |
| State management complexity | MEDIUM | Use separate DeploymentContext to avoid polluting AzurePortalContext |
| Over-engineering Phase 1 | HIGH | Scope strictly to what's listed in Phase 1 tasks; resist feature creep |
| Performance degradation from validation on every keystroke | MEDIUM | Run validation only on step transition or explicit "Validate" click |
| localStorage quota with large deployment sessions | LOW | Limit stored sessions to last 20; cap findings arrays at 50 items |
| Naming conflicts with existing shared.tsx components | LOW | New components live in components/ not pages/; use explicit imports |
| Wizard state complexity | MEDIUM | Use `useReducer` instead of multiple `useState` calls for wizard state |

---

## Summary of Findings

**Architecture:** The project has a solid foundation with a good data model and comprehensive resource simulation. The main architectural weakness is the monolithic App.tsx and the lack of a deployment tracking system.

**Priority gaps (Phase 1 targets):**
1. No deployment session tracking — every create action is fire-and-forget
2. No validation engine — users can create insecure resources with no warning
3. Shell components are embedded in App.tsx — not reusable or testable
4. No unified wizard foundation — ~60% code duplication across resource wizards
5. No reporting system — the platform can't show users what they did wrong

**Estimated implementation effort for Phase 1:** ~2,500 lines of new code across ~17 files

**Breaking-change risk:** LOW if new files are added and existing files are only extended (not modified) or only have routes added.
