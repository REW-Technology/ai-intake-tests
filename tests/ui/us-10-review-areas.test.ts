import { expect, test } from '@/fixtures/ui.fixture';
import { expectNoAxeViolations } from '@/ui/helpers/accessibility';

import {
  areaDashboard,
  backlogRows,
  councilArea,
  heldRow,
  mockReviewAreas,
  quickWinRow,
} from './us-10.helpers';
import { mockDashboards } from './us-6.helpers';

/**
 * Slice 10a — Dashboards, REVIEW AREAS. Four parts from live data: the decisions for the next session, the
 * expected-value/feasibility matrix, the portfolio mix and the prioritized backlog. Administrators and the Reviewers
 * of an area with a scoring model see it; an area's reviewer gets this tab alone (choice 18). The same figures are
 * readable as text for screen readers, so the type is proven without the SVG.
 */
const isMobile = (width: number) => width < 900;

test.describe('Review areas dashboard', () => {
  test.describe('as an Administrator', () => {
    test.use({ persona: 'admin' });

    test('[test] the four parts, the tabs and one "Data as of" show for an area', async ({
      app,
      dashboards,
      mocks,
      page,
    }) => {
      await mockDashboards(mocks);
      await mockReviewAreas(mocks, { areas: [councilArea()] });
      await app.open('/dashboards/intake-volume');

      await test.step('Assert: the Administrator gets the four dashboard tabs', async () => {
        for (const name of [
          /Intake volume/,
          /Approval aging/,
          /Request inventory/,
          /Review areas/,
        ]) {
          await expect(dashboards.tab(name)).toBeVisible();
        }
      });

      await dashboards.tab(/Review areas/).click();

      await test.step('Assert: the four parts and the data-as-of line', async () => {
        await expect(
          page.getByRole('region', { name: 'Decisions for this session' })
        ).toBeVisible();
        await expect(
          page.getByRole('region', { name: 'Expected value vs Feasibility' })
        ).toBeVisible();
        await expect(page.getByRole('region', { name: 'Portfolio mix' })).toBeVisible();
        await expect(page.getByRole('region', { name: 'Prioritized backlog' })).toBeVisible();
        await expect(dashboards.dataAsOf).toContainText('Data as of');
      });

      await expectNoAxeViolations(page);
    });

    test('[test] decisions name the session and offer Scorecard and Brief per ready request', async ({
      app,
      mocks,
      page,
    }) => {
      await mockDashboards(mocks);
      await mockReviewAreas(mocks, { areas: [councilArea()] });
      await app.open('/dashboards/review-areas/ai-council');

      const decisions = page.getByRole('region', { name: 'Decisions for this session' });
      await expect(decisions).toContainText('Next session: Dec 10, 2026');
      await expect(decisions.getByText('Fund a pilot')).toBeVisible();
      await expect(decisions.getByText('Higher vigilance: Legal')).toBeVisible();
      await expect(decisions.getByText('Expected value 2.40 · Feasibility 2.10')).toBeVisible();

      const quick = quickWinRow();
      await expect(
        decisions.getByRole('link', { name: `Scorecard ${quick.requestNo}` })
      ).toHaveAttribute(
        'href',
        `/requests/${quick.requestId}?tab=scores&area=ai-council#scorecard`
      );
      await expect(
        decisions.getByRole('link', { name: `Brief ${quick.requestNo}` })
      ).toHaveAttribute('href', `/requests/${quick.requestId}/scores/ai-council/brief`);
    });

    test('[test] no ready requests says so, and no sessions hides the decisions part', async ({
      app,
      mocks,
      page,
    }) => {
      await mockDashboards(mocks);
      await mockReviewAreas(mocks, {
        areas: [councilArea()],
        dashboards: { 'ai-council': areaDashboard({ decisions: [] }) },
      });
      await app.open('/dashboards/review-areas/ai-council');
      await expect(page.getByText('No requests are ready for decision')).toBeVisible();

      await mockReviewAreas(mocks, {
        areas: [councilArea({ sessions: false })],
        dashboards: { 'ai-council': areaDashboard({ area: councilArea({ sessions: false }) }) },
      });
      await page.reload();
      await expect(page.getByRole('region', { name: 'Portfolio mix' })).toBeVisible();
      await expect(page.getByRole('region', { name: 'Decisions for this session' })).toHaveCount(0);
    });

    test('[test] the matrix says each point and its state as a screen-reader table', async ({
      app,
      mocks,
      page,
    }) => {
      await mockDashboards(mocks);
      await mockReviewAreas(mocks, { areas: [councilArea()] });
      await app.open('/dashboards/review-areas/ai-council');

      const matrix = page.getByRole('region', { name: 'Expected value vs Feasibility' });
      await expect(matrix).toBeVisible();
      await expect(
        matrix.getByText(
          'Numbers match the ranked backlog. Green: ready for decision; hollow: on hold.'
        )
      ).toBeVisible();

      const table = matrix.getByRole('table', {
        name: 'Expected value vs Feasibility, as a table',
      });
      await expect(table.getByRole('columnheader', { name: 'Rank' })).toBeVisible();
      await expect(table.getByRole('columnheader', { name: 'Expected value' })).toBeVisible();
      await expect(table.getByRole('columnheader', { name: 'Feasibility' })).toBeVisible();

      const quick = quickWinRow();
      const held = heldRow();
      await expect(table.getByRole('row').filter({ hasText: quick.requestNo })).toContainText(
        'Ready for decision'
      );
      await expect(table.getByRole('row').filter({ hasText: held.requestNo })).toContainText(
        'On hold'
      );
    });

    test('[test] the mix says each class share against target, advice and the classes out of it', async ({
      app,
      mocks,
      page,
    }) => {
      await mockDashboards(mocks);
      await mockReviewAreas(mocks, { areas: [councilArea()] });
      await app.open('/dashboards/review-areas/ai-council');

      const mix = page.getByRole('region', { name: 'Portfolio mix' });
      await expect(mix).toContainText(
        'Recommended posture: business game-changer, leading with Lighthouses.'
      );

      const quick = mix.getByTestId('mix-quick_win');
      await expect(quick).toContainText('100% (1) · target 20–40% · Above target');
      await expect(quick.getByRole('progressbar', { name: 'Quick win' })).toHaveAttribute(
        'aria-valuenow',
        '100'
      );
      await expect(mix.getByTestId('mix-lighthouse')).toContainText('Below target');
      await expect(mix.getByTestId('mix-moonshot')).toContainText('No target');
      await expect(mix.getByRole('note')).toContainText(
        'Too many quick wins: look for bigger bets.'
      );
      await expect(mix.getByText('Low value (0): Park or stop')).toBeVisible();
    });

    test('[test] the backlog ranks scored, then not scored, then waiting; risk is in the table and the card opens the item', async ({
      app,
      mocks,
      page,
    }) => {
      await mockDashboards(mocks);
      await mockReviewAreas(mocks, { areas: [councilArea()] });
      await app.open('/dashboards/review-areas/ai-council');

      const backlog = page.getByRole('region', { name: 'Prioritized backlog' });
      await expect(backlog).toBeVisible();
      const quick = quickWinRow();
      const held = heldRow();

      await test.step('Assert: each request is listed', async () => {
        for (const row of [quick, held]) {
          await expect(backlog.getByText(row.requestNo)).toBeVisible();
        }
      });

      await test.step('Assert: an unscored request and a waiting one say so', async () => {
        // Both the unscored and the not-yet-started waiting request read "Not scored" in the Class cell.
        await expect(backlog.getByText('Not scored').first()).toBeVisible();
        await expect(backlog.getByText('Waiting for earlier reviews')).toBeVisible();
      });

      if (!isMobile(page.viewportSize()?.width ?? 0)) {
        await test.step('Assert: the risk says Cleared or Higher vigilance with its areas', async () => {
          await expect(backlog.getByText('Higher vigilance: Legal')).toBeVisible();
          await expect(backlog.getByText('Cleared', { exact: true }).first()).toBeVisible();
        });

        await test.step('Assert: the request name opens the request (the ID is a mouse-only link)', async () => {
          await expect(
            backlog.getByRole('link', { name: `${quick.title}, ${quick.requestNo}` })
          ).toHaveAttribute('href', `/requests/${quick.requestId}`);
        });

        const grid = backlog.getByRole('grid', { name: 'Prioritized backlog' });
        await expect(grid.getByRole('columnheader', { name: 'Rank' })).toBeVisible();
        await expect(grid.getByRole('columnheader', { name: 'Class' })).toBeVisible();
        await expect(grid.getByRole('columnheader', { name: 'Disposition' })).toBeVisible();
      } else {
        await test.step('Assert: the card leaves the risk and notes to the opened request', async () => {
          await expect(backlog.getByText('Higher vigilance: Legal')).toHaveCount(0);
          await expect(backlog.getByText('Cleared', { exact: true })).toHaveCount(0);
        });

        await test.step('Assert: a card opens the request scores tab of this area', async () => {
          await expect(
            backlog.getByRole('link').filter({ hasText: quick.requestNo })
          ).toHaveAttribute('href', `/requests/${quick.requestId}?tab=scores&area=ai-council`);
        });
      }
    });

    test('[test] the backlog pages when there is more data, and an empty backlog shows a message', async ({
      app,
      mocks,
      page,
    }) => {
      await mockDashboards(mocks);
      await mockReviewAreas(mocks, {
        areas: [councilArea()],
        dashboards: { 'ai-council': areaDashboard({ backlog: backlogRows(25) }) },
      });
      await app.open('/dashboards/review-areas/ai-council');

      await expect(page.getByText('Backlog request 1', { exact: true })).toBeVisible();
      await page.getByRole('button', { name: 'Go to next page' }).click();
      await expect(page.getByText('Backlog request 11', { exact: true })).toBeVisible();
      await expect(page.getByText('Backlog request 1', { exact: true })).toHaveCount(0);

      await mockReviewAreas(mocks, {
        areas: [councilArea()],
        dashboards: { 'ai-council': areaDashboard({ backlog: [] }) },
      });
      await page.reload();
      await expect(page.getByText('No requests have a step of this area yet')).toBeVisible();
    });

    test('[test] an area select switches area, and an unknown area opens the first one', async ({
      app,
      mocks,
      page,
      dashboards,
    }) => {
      const ethics = councilArea({ key: 'ethics-board', name: 'Ethics board' });
      await mockDashboards(mocks);
      const calls = await mockReviewAreas(mocks, {
        areas: [councilArea(), ethics],
        dashboards: {
          'ai-council': areaDashboard(),
          'ethics-board': areaDashboard({ area: ethics, posture: 'Ethics posture.' }),
        },
      });
      await app.open('/dashboards/review-areas/legal');
      await expect(page).toHaveURL(/\/dashboards\/review-areas\/ai-council$/);
      expect(calls.dashboard.every((url) => !url.pathname.includes('/legal/'))).toBe(true);

      await dashboards.choose(dashboards.areaFilter, 'Ethics board');
      await expect(page).toHaveURL(/\/dashboards\/review-areas\/ethics-board$/);
      await expect
        .poll(() => calls.dashboard.at(-1)?.pathname)
        .toContain('/areas/ethics-board/dashboard');
      await expect(page.getByText('Ethics posture.')).toBeVisible();
    });

    test('[test] an Administrator sets the next session date', async ({
      app,
      dashboards,
      mocks,
      page,
    }) => {
      await mockDashboards(mocks);
      const calls = await mockReviewAreas(mocks, { areas: [councilArea()] });
      await app.open('/dashboards/review-areas/ai-council');

      await page.getByRole('button', { name: 'Set session date' }).click();
      const dialog = page.getByRole('dialog', { name: 'Set the session date' });
      await expect(dialog).toBeVisible();
      await dashboards.setDate(dialog.getByRole('group', { name: /Session date/ }), '2027-01-14');
      await dialog.getByRole('button', { name: 'Save' }).click();

      await expect(page.getByText('Session date set')).toBeVisible();
      expect(calls.sessions).toEqual([{ date: '2027-01-14' }]);
    });

    test('[test] no scoring areas says so and a failed dashboard offers a retry', async ({
      app,
      mocks,
      page,
    }) => {
      await mockDashboards(mocks);
      await mockReviewAreas(mocks, { areas: [] });
      await app.open('/dashboards/review-areas');
      await expect(page.getByText('None of your review areas scores requests.')).toBeVisible();

      await mockReviewAreas(mocks, {
        areas: [councilArea()],
        dashboardProblem: { status: 500, code: 'INTERNAL' },
      });
      await app.open('/dashboards/review-areas/ai-council');
      await expect(page.getByText('The dashboard could not be loaded.')).toBeVisible({
        timeout: 15_000,
      });
      await expect(page.getByRole('button', { name: 'Try again' })).toBeVisible();
    });
  });

  test.describe('as a Reviewer of a scoring area', () => {
    test.use({ persona: 'reviewerTech' });

    test('[test] the area reviewer gets the area page, not the dashboard tabs, and the area in the menu', async ({
      app,
      mocks,
      page,
    }) => {
      await mockDashboards(mocks);
      await mockReviewAreas(mocks, { areas: [councilArea()] });
      await app.open('/dashboards/review-areas');

      // Slice 10c, C32: a Reviewer who is neither Administrator nor Observer has the area's own page instead.
      await expect(page).toHaveURL(/\/review-areas\/ai-council$/);
      await expect(page.getByRole('heading', { name: 'AI Council', level: 1 })).toBeVisible();
      await expect(page.getByRole('tab')).toHaveCount(0);
      await expect(page.getByRole('region', { name: 'Decisions for this session' })).toBeVisible();

      // The menu names the scoring-area item after the area, and there is no figure "Dashboards" item.
      await app.openMenu();
      await expect(app.mainMenu.getByRole('link', { name: 'AI Council' })).toBeVisible();
      await expect(app.mainMenu.getByRole('link', { name: 'Dashboards' })).toHaveCount(0);
    });

    test('[test] a model with one output has no matrix, only the mix and the backlog', async ({
      app,
      mocks,
      page,
    }) => {
      const oneOutput = councilArea({ outputs: [{ key: 'value', label: 'Expected value' }] });
      delete oneOutput.matrix;
      await mockDashboards(mocks);
      await mockReviewAreas(mocks, {
        areas: [oneOutput],
        dashboards: { 'ai-council': areaDashboard({ area: oneOutput }) },
      });
      await app.open('/dashboards/review-areas/ai-council');

      await expect(page.getByRole('region', { name: 'Portfolio mix' })).toBeVisible();
      await expect(page.getByRole('region', { name: 'Prioritized backlog' })).toBeVisible();
      await expect(page.getByRole('region', { name: /vs/ })).toHaveCount(0);
    });

    test('[test] a reviewer with no scoring area has no Dashboards and sees the no-areas state', async ({
      app,
      mocks,
      page,
    }) => {
      await mockDashboards(mocks);
      await mockReviewAreas(mocks, { areas: [] });
      await app.open('/dashboards/review-areas');
      await expect(page.getByText('None of your review areas scores requests.')).toBeVisible();
      await app.openMenu();
      await expect(app.mainMenu.getByRole('link', { name: 'Dashboards' })).toHaveCount(0);
    });
  });

  test.describe('access', () => {
    test.use({ persona: 'requester1' });

    test('[test] a Requestor has no Review areas', async ({ app, mocks, page }) => {
      await mockDashboards(mocks);
      await mockReviewAreas(mocks, { areas: [councilArea()] });
      await app.open('/dashboards/review-areas');
      await expect(page.getByTestId('no-access-state')).toBeVisible();
      await app.openMenu();
      await expect(app.mainMenu.getByRole('link', { name: 'Dashboards' })).toHaveCount(0);
    });
  });

  test.describe('access as an Observer', () => {
    test.use({ persona: 'observer' });

    test('[test] an Observer has no Review areas', async ({ app, mocks, page }) => {
      await mockDashboards(mocks);
      await mockReviewAreas(mocks, { areas: [councilArea()] });
      await app.open('/dashboards/review-areas');
      await expect(page.getByTestId('no-access-state')).toBeVisible();
    });
  });
});
