# Review workflow

[Catalog](../README.md) › Review workflow

The catalog for how a submitted request is reviewed: the review queue, request detail, reviewer step actions, information requests and replies, override of a Not recommend, manual assignment, set priority, approval routing and the request and step statuses. Each feature lists the implementation files and the tests that prove it.

## Features

- [Review queue](review-queue.yaml) — the three queue views, the filters, the counts and Assign to me.
- [Request detail](request-detail.yaml) — the request header, its tabs, the action panel and what a user who may not see it gets.
- [Reviewer step actions](review-actions.yaml) — Recommend, Not recommend, Request Information, Add Recommendation and Not Applicable, with their comments and recorded area.
- [Information requests and replies](information-requests.yaml) — a reviewer's question, the requester's reply and the question's life.
- [Override a Not recommended](override-not-recommended.yaml) — an Administrator overturns a blocking Not recommend and the held steps resume.
- [Manual assignment](manual-assignment.yaml) — Add reviewer, Assign reviewers, Reassign, Delegate and Escalate.
- [Set priority](set-priority.yaml) — an Administrator sets High, Medium or Low with a reason.
- [Approval routing](approval-routing.yaml) — the routing rules, the review plan, stages and SLA policies.
- [Request and review statuses](request-statuses.yaml) — the request and step statuses and how each is reached.
