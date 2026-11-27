! Replaced with `MVP Requirements for AI Intake Portal.md`


# Epic 1: Unified Intake Experience

## Business Objective

Provide a single enterprise entry point for technology and AI-related requests, replacing multiple intake channels and generating a single request identifier that is tracked through its lifecycle.

## User Flow: Submit New Request

User accesses Intake Portal
↓
Select "Create Request"
↓
Select Request Type
↓
Complete Dynamic Form
↓
Complete Business Value Section
↓
STEP Questions Triggered (if applicable)
↓
Review & Submit
↓
System Generates Request ID
↓
Request Routed for Governance Review
↓
Request Appears in Status Dashboard

## User Story 1.1 - Access Intake Portal

As a Business User
I want a single portal where I can submit technology and AI requests
So that I no longer need to determine which intake process to follow.

### Requirements

- Portal shall provide a single entry point for all request submissions.
- Portal shall present request categories.
- Portal shall support authenticated access.
- Portal shall display user's active requests.
- Portal shall display request statuses.

## User Story 1.2 - Create Request

As a Requestor
I want to submit a request using a guided form
So that all required information is collected during intake.

### Requirements

Portal shall collect:

Problem Description

- Business problem
- Current state
- Desired outcome
- Business unit alignment

Expected Value

- Value driver
- KPI definition
- Baseline metric
- Target metric

Feasibility

- Systems involved
- Data dependencies
- Existing reuse opportunities

Risks

- Data sensitivity
- Third-party involvement
- Compliance concerns

Funding

- Funding source
- Estimated cost
- Requested timeline

## User Story 1.3 - Single Request ID

As a Requestor
I want every submission assigned a unique identifier
So that I can track it throughout its lifecycle.

### Requirements

- Generate unique request number.
- Request ID immutable once created.
- Request ID displayed throughout portal.
- Request ID included in all workflow notifications.

## User Story 1.4 - Request Status Dashboard

As a Requestor
I want visibility into progress of my request
So that I know its current stage and next steps.

### Requirements

Request shall display:

- Current status
- Assigned owner
- Submission date
- Approval history
- Outstanding actions
- Current workflow stage

Example statuses:

- Draft
- Submitted
- Under Review
- Information Requested
- Architecture Review
- Approved
- Rejected

# Epic 2: STEP Dynamic Questionnaire

Render different questions based on the previous answers to guide users through the process of assessment.

## User Flow

Request Submitted
↓
System evaluates responses
↓
STEP trigger conditions checked
↓
Additional STEP questions displayed
↓
Request updated
↓
Routing updated

## User Story 2.1 - Dynamic STEP Triggering

As a Requestor
I want compliance questions shown only when required
So that submission remains simple.

### Requirements

System shall trigger STEP questions when:

- New vendor detected
- New integration detected
- Sensitive data identified
- New AI solution identified
- External data exchange identified

## User Story 2.2 - Capture Compliance Information

As a Governance Reviewer
I want compliance data collected during intake
So that additional review cycles are reduced.

### Requirements

Collect:

- Data classification
- Vendor involvement
- AI usage
- Security impact
- Compliance impact
- Geographic scope

# Epic 3: Governance Workflow

To determine governance rules, set flows

## User Flow

Request Submitted
↓
Governance Engine
↓
Approval Route Determined
↓
Architecture Review
↓
Manual Assignment (if needed)
↓
Decision Recorded
↓
Request Updated

## User Story 3.1 - Approval Routing Engine

As a Governance Administrator
I want requests automatically routed
So that appropriate approvers are engaged.

### Requirements

Routing based on:

- Request type
- Business unit
- Data sensitivity
- Vendor involvement
- Funding requirement
- STEP outcome

## User Story 3.2 - Architecture Review Workflow

As an Architecture Reviewer
I want requests assigned to architecture review
So that technical feasibility can be assessed.

### Requirements

Reviewer can:

- Approve
- Reject
- Request Information
- Add recommendations

System shall track:

- Reviewer
- Decision
- Comments
- Decision date

## User Story 3.3 - Manual Assignment

As a Governance Administrator
I want requests reassigned manually
So that exceptions can be handled.

### Requirements

- Change ownership
- Delegate review
- Add additional reviewers
- Escalate request

Audit history maintained.

# Epic 4: Business Value Collection

To add section for business value request

## User Story 4.1 - Capture Business Value

As a Requestor
I want to define expected business outcomes
So that requests can be prioritized consistently.

### Requirements

Capture:

- Revenue impact
- Productivity impact
- Cost reduction
- Risk reduction
- Customer impact
- Strategic alignment

KPI Section

For each KPI:

- Metric Name
- Baseline
- Target
- Measurement Method

# Epic 5: User & Access Management

## User Flow

User Login
↓
Identity Provider Authentication
↓
Role Determined
↓
Portal Access Granted
↓
Permissions Applied

## User Story 5.1 - Identity Integration

As a User
I want to use my corporate credentials
So that I do not require a separate login.

### Requirements

- Single sign-on support
- User profile synchronization
- Group synchronization
- Session management

## User Story 5.2 - Role-Based Access Control – To be done in the way to map with DXM RBAC

As a Security Administrator
I want access controlled through roles
So that users only access appropriate functionality.

### Roles

Requestor

Can:

- Create requests
- View own requests
- Update requested information

Reviewer

Can:

- Review assigned requests
- Approve
- Reject
- Request information

Administrator

Can:

- Configure routing
- Assign reviewers
- Manage users
- View all requests

# Epic 6: Reporting

## User Story 6.1 - Intake Volume Dashboard

As a Governance Lead
I want visibility into intake demand
So that trends can be monitored.

### Metrics

- Requests submitted
- Requests by type
- Requests by BU
- Requests by month
- Approval rate

## User Story 6.2 - Approval Aging Dashboard

As a Governance Manager
I want to identify approval bottlenecks
So that reviews can be accelerated.

### Metrics

- Average approval duration
- Pending approvals
- Aging by reviewer
- Aging by workflow step

## User Story 6.3 - Request Inventory Dashboard

As a Portfolio Manager
I want visibility into all requests
So that portfolio oversight is possible.

### Metrics

- Requests by status
- Requests by type
- Requests by business unit
- Requests by priority
- Open vs closed requests

## User Story 6.4 - Project Scope Summary Report

As a Governance Reviewer
I want a summary document generated automatically
So that decisions can be made efficiently.

### Report Contents

- Request ID
- Request Name
- Requestor
- Business Problem
- Target Outcome
- Business Value
- KPIs
- Risk Assessment
- Required Approvals
- Architecture Review Outcome
- Current Status

## User Story 6.5 - Types of the graphs

As a Portfolio Manager
I want visualization options in my portfolio
So that I can showcase insights in other ways.

### Graphs

- Line graphs for aging approvals only
- Pie Char for every type apart from "over the time" things
- Bar chart for every type apart from "over the time" things
