# Approval routing

[Features](../../README.md) › [Review workflow](../README.md) › Approval routing

How a submitted request becomes a review plan of review steps grouped by stage and review area. Routing rules on the request's release are evaluated against the request's facts; matching rules merge by area, the lowest stage wins, and every planned step starts Waiting until its stage can start. Stage rules give the request its status, and SLA policies give each started step its due dates.

## Behaviors

- A submitted request gets a review plan from the routing rules of the release it was submitted on.
- Every routing rule whose condition matches the request's facts applies.
- When several matching rules require the same review area, the requirement at the lowest stage wins.
- At the winning stage, the rule whose key sorts first names the step and gives its SLA policy.
- A planned review step has a review area, a stage, a rule, a blocking or advisory kind and an SLA policy.
- Reviews in one stage run in parallel, and stages run in order.
- Every planned step starts Waiting.
- A stage starts when every earlier stage has no uncleared blocking step.
- A stage of advisory steps only starts with the next stage.
- An advisory-only stage after the last blocking stage starts with that last blocking stage.
- A starting step becomes Received.
- A Waiting step that was assigned starts as Under Review.
- A starting step copies its SLA policy and sets its first-response and decision due dates.
- A step whose SLA policy is "No SLA" gets no due dates and shows "No SLA".
- A request with no blocking step, because no rule matched or only advisory rules did, stays Submitted and waits for an Administrator to assign reviewers.
- The active stage is the lowest stage with an uncleared blocking step.
- Configurable: stage 10 "Reviews" gives the request Under Review, and Architecture Review when Enterprise Architecture is the only uncleared blocking area in stage 10.
- Configurable: stage 20 "AI Council" gives the request Under Review.
- Configurable: Governance reviews every request at stage 10 with the Standard SLA as a blocking review.
- Configurable: Enterprise Architecture reviews an AI Initiative request and a System Integration request at stage 10, and any request with a new integration.
- Configurable: Procurement reviews a Technology Procurement request at stage 10, and any request with a new vendor.
- Configurable: Integration reviews a System Integration request with a new integration at stage 10.
- Configurable: Security Architecture reviews a request with sensitive data at stage 10.
- Configurable: CDO/AI reviews a request with a new AI solution at stage 10.
- Configurable: Compliance reviews a request with an external data transfer at stage 10.
- Configurable: Finance reviews a request with high funding at stage 10.
- Configurable: AI Council reviews at stage 20 a request whose estimated maximum cost is greater than the AI Council threshold, set to 100000.
- Configurable: the Standard SLA gives a first response in 5 working days and a decision in 22 working days.
- Configurable: the AI Council SLA gives a first response in 5 working days and a decision in 25 working days.
- A request's review area names come from the release it was submitted on.
- A request's plan stays on its release, so a later published release does not change its reviews or SLA.
- A relaunch plans the new round from the same release.
- A review area an Administrator added by hand is carried into the next round when a rule for that area does not already give a step.
