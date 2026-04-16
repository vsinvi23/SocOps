# Dual-Layer Incident UX Specification

## Objective
Enable two different operating modes in the same platform experience:
1. **Contextual View (default):** business-first, risk-first, decision-ready.
2. **Expert View (on demand):** full telemetry and technical evidence for deep investigation.

This allows CISOs and non-technical stakeholders to understand incident impact quickly while giving analysts and experts advanced forensic access without switching tools.

---

## Core UX Model

### 1) Contextual View (Default)
**Audience:** CISO, leadership, most analysts during triage.

**Design principles:**
- Prioritize incident summary over telemetry detail.
- Use plain language labels (e.g., "Business Impact", "At-Risk Assets", "Likely Attack Path").
- Collapse technical data behind explicit user actions.

**Default visible content:**
- Incident severity and confidence.
- Risk score and trend.
- Business impact summary (systems, data classes, processes affected).
- Recommended next actions.
- Owner, SLA timer, and status.

**Hidden by default:**
- Raw SIEM logs.
- Query payloads and low-level detections.
- Packet-level network and endpoint telemetry.

### 2) Expert View (On Demand)
**Audience:** SOC experts, detection engineers, IR specialists.

**Entry points:**
- "Investigate" CTA from incident card/detail.
- "Deep Dive" CTA from any contextual widget.
- Role-based direct access to advanced modules.

**Technical evidence shown in Expert mode:**
- **SIEM:** raw events/log lines, parser fields, correlation rule IDs.
- **DAM:** executed DB queries, source account, object/table access, anomalies.
- **NDR:** flow/session metadata, packet-derived indicators, protocol anomalies.
- **EDR:** process tree, command lines, parent-child execution lineage, host telemetry.

---

## Progressive Disclosure Behavior
1. User lands on **Overview** with business-level summary.
2. User clicks **Investigate** to expand correlated evidence and analyst workflow context.
3. User clicks **Deep Dive** to reveal full telemetry panes and technical consoles.
4. User can return to contextual mode without losing navigation state.

**Interaction requirements:**
- Preserve filters/time range while switching modes.
- Keep incident entity context (asset/user/session) pinned across tabs.
- Render an explicit "Advanced Data" badge when expert-only data is displayed.

---

## Incident Detail Page Information Architecture

### Required tabs (in order)
1. **Overview** (default)
2. **Timeline** (correlated events)
3. **Assets**
4. **Users**
5. **Technical Details** (advanced)
6. **Data Sources**

### Data Sources section taxonomy
Within the **Data Sources** tab, include source-type panels for:
- Endpoint (Wazuh / EDR)
- Network (NDR / NBAD - Zeek, Suricata)
- Database (DAM)
- Data Loss (DLP)
- Access Control (NAC - PacketFence)
- User Behavior (UEBA)
- Threat Intelligence (MISP / TI feeds)
- Vulnerability & Compliance (Wazuh / scanners)
- Application & API Activity (App logs / WAF)
- Cloud & Identity (IAM / Cloud logs)

Each panel should support:
- Health/status indicator of ingestion.
- Last-seen event timestamp.
- "Open in Technical Details" deep link.

---

## Advanced Modules (Role-Based)
Expose the following modules only when the user has permission:
- **SIEM Workbench:** search, filters, saved queries, correlation drill-down.
- **DAM Console:** DB activity traces, policy violations, suspicious query review.
- **NDR Console:** traffic analysis, session pivots, anomaly exploration.

**Security controls:**
- Module visibility controlled by role + entitlement.
- Sensitive fields (PII/secrets) masked by policy in all views.
- Audit-log all accesses to expert telemetry and console actions.

---

## Role-Based UI Rules

### CISO
- Landing: executive dashboard + incident summaries.
- Default: Contextual View only.
- No access to raw telemetry tabs/modules unless explicitly granted.

### Analyst
- Landing: queue + triage workflows.
- Default: Contextual View with quick "Investigate" access.
- Can open Timeline/Assets/Users and selected Technical Details.

### Expert
- Landing: investigation workspace.
- Full access to Contextual + Expert views and advanced consoles.
- Can pivot across SIEM/DAM/NDR with linked context.

---

## Recommended UI Components
- **Mode Toggle:** `Context` / `Expert` segmented control in incident header.
- **Investigate CTA:** visible in summary cards and timeline anomalies.
- **Deep Dive Drawer/Panel:** right-side expandable panel for raw evidence.
- **Entity Pivot Chips:** reusable asset/user/session chips for fast correlation.
- **Access Guard Component:** standard "insufficient permissions" state for hidden modules.

---

## Acceptance Criteria
1. Non-technical users can assess incident risk/impact from Overview without viewing raw logs.
2. Experts can reach SIEM/DAM/NDR-level evidence in <=2 clicks from incident overview.
3. Tab structure includes all required tabs and data-source categories.
4. Role-based visibility enforces CISO/Analyst/Expert separation.
5. Mode switching preserves incident context, filters, and timeframe.
6. Advanced module access and telemetry viewing actions are auditable.

---

## Outcome
This dual-layer UX supports executive clarity and technical depth in one workflow, reducing handoff friction and accelerating investigation while preserving least-privilege access.
