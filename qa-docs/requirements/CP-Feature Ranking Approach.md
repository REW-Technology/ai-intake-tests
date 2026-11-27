# Feature Ranking Approach

## Priority Score

**Priority Score = (Customer Impact × 30%) + (Product Improvement × 15%) + (Reusability × 25%) + (Complexity × 15%) + (Dependency × 15%)**

Each criteria is scored 1 to 5.

For Complexity and Dependency, scoring is reversed: a feature that is simpler and more within the team's control receives a higher score.

## Scoring Criteria

| Criteria | Weight | What It Measures | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|---|
| **Customer Impact** | 30% | Breadth and frequency of customer impact. Considers how many customers/users are affected and how often they use the capability. | Very limited impact; few users/customers and infrequent use | Limited customer group or occasionally used capability | Moderate customer/user population or regularly used capability | Large customer/user group and frequently used capability | Very broad customer impact and/or critical, high-frequency capability |
| **Product Improvement** | 15% | How significantly the feature improves the product or customer experience. | Nice-to-have or cosmetic improvement | Minor improvement with limited impact on existing experience | Meaningful improvement or addresses a recognized pain point | Solves a significant customer problem or frequently requested enhancement | Resolves a critical customer problem or represents a major, high-value product capability |
| **Reusability** | 25% | Whether the capability can be reused beyond the immediate feature or application. | One-off, highly specific implementation | Limited reuse within the same feature/product area | Reusable across several use cases within the product | Reusable across multiple products, teams or applications | Strategic shared capability with broad reuse across Digital One / enterprise solutions |
| **Complexity** | 15% | Relative implementation effort and technical complexity. Higher score = lower complexity. | Very high complexity; major architectural or engineering change | High complexity requiring significant engineering effort | Moderate implementation complexity and effort | Relatively simple, using established patterns/components | Low complexity; straightforward implementation using existing capabilities |
| **Dependency** | 15% | Degree of dependency on other teams, systems or decisions. Higher score = fewer dependencies. | Multiple critical external dependencies/blockers | Significant dependencies requiring substantial cross-team coordination | Some external dependencies, but manageable within delivery planning | Minor dependencies with limited delivery risk | Fully or almost fully within the team's control |

## Recommended Process

### 1. Collect ideas first, prioritize second

Create a consolidated backlog containing all ideas and requests, rather than filtering them as they are submitted.

Inputs should include:

- Ideas and priorities from Vanya/Vedran
- Inputs from Ari/Tom
- Feedback from other business and product stakeholders
- Customer requests and identified pain points
- Ideas already submitted through Aha!

This creates a single transparent backlog and reduces the risk of prioritization being driven primarily by the most recent request or the most vocal stakeholder.

### 2. Product/business team scores value

Product stakeholders assess:

- Customer Impact
- Product Improvement

This keeps the assessment of customer and product value with the people closest to customers, product strategy and business needs.

### 3. Technical team adds engineering analysis

The technical team then reviews the consolidated backlog and scores:

- Reusability
- Complexity
- Dependencies

This adds technical feasibility and strategic architecture considerations without allowing implementation complexity alone to determine product priorities.

### 4. Calculate the weighted score

For example, a feature receives:

- Customer Impact: 5
- Product Improvement: 4
- Reusability: 5
- Complexity: 3
- Dependency: 2

The calculation is:

**(5 × 0.30) + (4 × 0.15) + (5 × 0.25) + (3 × 0.15) + (2 × 0.15) = 4.10**

**Priority Score = 4.10 / 5**

## Suggested Ranking

- **4.0 to 5.0:** P1 / Highest priority
- **3.0 to 3.9:** P2 / High priority
- **2.0 to 2.9:** P3 / Medium priority
- **Below 2.0:** P4 / Lower priority

The score should be a decision-support mechanism, not an automatic decision maker.

Regulatory, contractual, security, production stability, or committed roadmap items may need to override the calculated ranking.

## Benefits of the Approach

- **Customer-led:** 45% of the score comes directly from Customer Impact and Product Improvement, keeping prioritization anchored in actual customer and product value.
- **Encourages reusable capabilities:** Giving Reusability 25% prevents the roadmap from becoming a collection of isolated features. A capability that solves one request but can also be reused by other products or teams receives appropriate strategic value.
- **Balances value against effort:** Complexity and dependencies ensure that two similarly valuable features can be differentiated based on how realistically and efficiently they can be delivered.
- **Makes external dependencies visible:** Features heavily dependent on other teams, unavailable data, APIs, architecture decisions or other programs naturally receive a lower delivery-readiness score.
- **Separates business value from technical analysis:** Product stakeholders assess the "why", while the technical team assesses the "how". This creates a healthier prioritization model than asking either group to score everything independently.
- **Creates transparency:** By first consolidating ideas from stakeholders and Aha!, and then applying the same scoring model to all of them, it becomes easier to explain why one feature is being prioritized over another.
- **Supports portfolio-level thinking:** The strong Reusability weighting helps identify opportunities where one investment can enable several future features, products or Digital One capabilities rather than optimizing each application independently.

## Simple process summary

Collect all ideas → Consolidate in Aha! → Business/Product scoring → Technical assessment → Calculate Priority Score → Joint review → Roadmap

This gives you a defensible prioritization process where business determines value, technology assesses feasibility and reuse, and the final roadmap reflects both.
