import { expect, test } from '@/fixtures/ui.fixture';

/**
 * The Review queue (US 3.2 AC1; PDF 4.7): three views, the filters, "Overdue only" kept in the address, and
 * "Assign to me" on a waiting step. Mocked backend, all three form factors.
 */
const AREA = { key: 'security-architecture', name: 'Security Architecture' };

const queueItem = (overrides: {
  id: string;
  title: string;
  requestNo: string;
  status?: string;
  overdue?: boolean;
  assignable?: boolean;
}) => ({
  request: {
    businessUnit: { code: 'TSA', name: 'Test Unit Alpha' },
    id: `request-${overrides.id}`,
    priority: 'MEDIUM',
    requestNo: overrides.requestNo,
    requestType: { key: 'ai-initiative', name: 'AI Initiative' },
    submittedAt: '2026-11-28T09:00:00Z',
    title: overrides.title,
  },
  step: {
    area: AREA,
    availableActions: overrides.assignable ? ['ASSIGN_TO_ME'] : [],
    blocking: true,
    id: overrides.id,
    origin: 'RULE',
    overdue: overrides.overdue ?? false,
    round: 1,
    stage: 10,
    status: overrides.status ?? 'RECEIVED',
    version: 1,
  },
});

const pageOf = (items: unknown[]) => ({
  items,
  page: 0,
  size: 20,
  totalItems: items.length,
});

test.describe('Review queue (UI, mocked)', () => {
  test.use({ persona: 'reviewerTech' });

  test('[test] the three views, Overdue only, and Assign to me wire to the server', async ({
    app,
    mocks,
    page,
    reviewQueue,
  }) => {
    const waiting = queueItem({
      id: 's0000000-0000-4000-8000-000000000001',
      title: '[test] Queue overdue request',
      requestNo: 'TSA-1126-00001',
      assignable: true,
    });
    const calls: URL[] = [];
    await mocks.json('GET', '/api/review-queue/counts', {
      waiting: 1,
      assigned: 0,
      overdue: 1,
    });
    await mocks.json('GET', '/api/review-areas', { items: [AREA] });
    await mocks.on('GET', '/api/review-queue', ({ url }) => {
      calls.push(url);
      return { body: pageOf([waiting]) };
    });
    await mocks.json('POST', '/api/review-steps/:id/assign-to-me', {
      ...waiting.step,
      assignee: { id: '00000000-0000-4000-8000-000000000099', name: 'Local Reviewer' },
    });

    await app.open('/review-queue');

    await test.step('Assert: the three views show', async () => {
      await expect(reviewQueue.tab('Waiting in my areas')).toBeVisible();
      await expect(reviewQueue.tab('Assigned to me')).toBeVisible();
      await expect(reviewQueue.tab('All in my areas')).toBeVisible();
      await expect(reviewQueue.entry(waiting.request.title)).toBeVisible();
    });

    await test.step('Act: open Assigned to me', async () => {
      await reviewQueue.openTab('Assigned to me');
      await expect.poll(() => calls.at(-1)?.searchParams.get('view')).toBe('assigned');
    });

    await test.step('Act: switch Overdue only on', async () => {
      await reviewQueue.openFilters();
      await reviewQueue.overdueOnly.click();
      await expect(reviewQueue.overdueOnly).toBeChecked();
      await expect.poll(() => calls.at(-1)?.searchParams.get('overdue')).toBe('true');
    });

    await test.step('Assert: the address keeps Overdue only and the queue reads it on reload', async () => {
      await expect(page).toHaveURL(/overdue=true/);
      await app.open('/review-queue?view=all&overdue=true');
      await reviewQueue.openFilters();
      await expect(reviewQueue.overdueOnly).toBeChecked();
      await expect.poll(() => calls.at(-1)?.searchParams.get('overdue')).toBe('true');
      await expect.poll(() => calls.at(-1)?.searchParams.get('view')).toBe('all');
    });

    await test.step('Act: Assign to me on a waiting step', async () => {
      await app.open('/review-queue');
      await reviewQueue.openTab('Waiting in my areas');
      const entry = reviewQueue.entry(waiting.request.title);
      await expect(entry).toBeVisible();
      const direct = entry.getByRole('button', { name: 'Assign to me', exact: true });
      if (await direct.isVisible().catch(() => false)) {
        await direct.click();
      } else {
        await entry.getByRole('button', { name: 'Actions', exact: true }).click();
        await page.getByRole('menuitem', { name: 'Assign to me', exact: true }).click();
      }
      await expect(page.getByText('Assigned to you')).toBeVisible();
    });
  });
});
