import { expect, test } from '@/fixtures/ui.fixture';
import { mockIdentity } from '@/mocks';

/**
 * Home's extra blocks for people who review and administer: "Your reviews" (waiting, assigned and overdue
 * counts, each opening its queue view, or the no-area notice), "Needs attention" and the background-jobs
 * warning for Administrators. A Requester sees none of them. Mocked backend, all three form factors.
 */
const emptyPage = { items: [], page: 0, size: 5, totalItems: 0 };

const mockRequesterBlocks = async (mocks: import('@/mocks').MockBackend) => {
  await mocks.json('GET', '/api/request-types', { items: [] });
  await mocks.json('GET', '/api/requests/mine', emptyPage);
  await mocks.json('GET', '/api/information-requests/mine', { items: [] });
};

test.describe('Home for reviewers and administrators (UI, mocked)', () => {
  test.describe('a Reviewer', () => {
    test.use({ persona: 'reviewerTech' });

    test('[test] Your reviews counts open the waiting, assigned and overdue queue views', async ({
      app,
      home,
      mocks,
    }) => {
      await mockRequesterBlocks(mocks);
      await mocks.json('GET', '/api/review-queue/counts', {
        waiting: 4,
        assigned: 2,
        overdue: 1,
      });

      await app.open();

      await test.step('Assert: the three counts show with their queue links', async () => {
        await expect(home.yourReviews).toBeVisible();
        await expect(home.yourReviews).toContainText('Your reviews');
        await expect(home.countLink(/4\s*Waiting in your areas/)).toHaveAttribute(
          'href',
          '/review-queue?view=waiting'
        );
        await expect(home.countLink(/2\s*Assigned to you/)).toHaveAttribute(
          'href',
          '/review-queue?view=assigned'
        );
        await expect(home.countLink(/1\s*Overdue/)).toHaveAttribute(
          'href',
          '/review-queue?view=all&overdue=true'
        );
      });
    });

    test('[test] a Reviewer with no review area sees the notice and only the assigned count', async ({
      app,
      home,
      mocks,
    }) => {
      await mockRequesterBlocks(mocks);
      await mocks.json('GET', '/api/me', {
        ...mockIdentity('reviewerTech'),
        reviewAreas: [],
      });
      await mocks.json('GET', '/api/review-queue/counts', {
        waiting: 0,
        assigned: 2,
        overdue: 0,
      });

      await app.open();

      await expect(home.yourReviews).toBeVisible();
      await expect(home.yourReviews).toContainText(
        'You have the Reviewer role but no review area. Contact an administrator.'
      );
      await expect(home.countLink(/2\s*Assigned to you/)).toHaveAttribute(
        'href',
        '/review-queue?view=assigned'
      );
      await expect(home.yourReviews.getByText('Waiting in your areas')).toHaveCount(0);
      await expect(home.yourReviews.getByText('Overdue', { exact: true })).toHaveCount(0);
    });
  });

  test.describe('a Requester', () => {
    test('[test] a Requester has no Your reviews, Needs attention or jobs warning', async ({
      app,
      home,
      mocks,
      page,
    }) => {
      await mockRequesterBlocks(mocks);
      await mocks.json('GET', '/api/requests/attention-counts', {
        manualAssignment: 1,
        overrideRequested: 2,
        rejected: 3,
        assigneeWithoutRole: 4,
        stepAreaNotInPlan: 5,
        rejectedWithinDays: 7,
      });

      await app.open();

      await expect(home.yourRequests).toBeVisible();
      await expect(home.yourReviews).toHaveCount(0);
      await expect(home.needsAttention).toHaveCount(0);
      await expect(page.getByText('Background jobs have stopped')).toHaveCount(0);
    });
  });

  test.describe('an Administrator', () => {
    test.use({ persona: 'admin' });

    test('[test] Needs attention counts and the jobs warning show for an Administrator', async ({
      app,
      home,
      mocks,
      page,
    }) => {
      await mockRequesterBlocks(mocks);
      await mocks.json('GET', '/api/review-queue/counts', {
        waiting: 0,
        assigned: 0,
        overdue: 0,
      });
      await mocks.json('GET', '/api/requests/attention-counts', {
        manualAssignment: 2,
        overrideRequested: 1,
        rejected: 3,
        assigneeWithoutRole: 4,
        stepAreaNotInPlan: 5,
        rejectedWithinDays: 7,
      });
      await mocks.json('GET', '/api/admin/job-health', {
        lateJobs: [{ name: 'sla-reminder-scan', lateSince: '2026-11-28T08:00:00Z' }],
        heldEmails: 2,
        failedScopeReports: { count: 0, requests: [] },
      });

      await app.open();

      await test.step('Assert: Needs attention counts open the matching All requests filter', async () => {
        await expect(home.needsAttention).toBeVisible();
        await expect(home.countLink(/2\s*Waiting for manual assignment/)).toHaveAttribute(
          'href',
          '/requests?attention=MANUAL_ASSIGNMENT'
        );
        await expect(home.countLink(/1\s*Asked an administrator to submit/)).toHaveAttribute(
          'href',
          '/requests?attention=OVERRIDE_REQUESTED'
        );
        await expect(home.countLink(/3\s*Rejected in the last 7 days/)).toHaveAttribute(
          'href',
          '/requests?attention=REJECTED_RECENTLY'
        );
        await expect(
          home.countLink(/4\s*Reviews assigned to someone without the role/)
        ).toHaveAttribute('href', '/requests?attention=ASSIGNEE_WITHOUT_ROLE');
        await expect(home.countLink(/5\s*STEP areas with no review/)).toHaveAttribute(
          'href',
          '/requests?attention=STEP_AREA_NOT_IN_PLAN'
        );
      });

      await test.step('Assert: the jobs and held-email warnings show', async () => {
        await expect(page.getByText('Background jobs have stopped')).toBeVisible();
        await expect(page.getByText(/Late since .*SLA reminders/)).toBeVisible();
        await expect(page.getByText('Emails are not being sent')).toBeVisible();
      });
    });
  });
});
