import { expect, test } from '@/fixtures/api.fixture';

import { auditEntries } from './support/admin';
import { auditDetail, downloadDashboardCsv, freshBusinessUnit } from './support/reporting';

/**
 * Spec 4.14 / PDF 5.2 Administrator: the Audit log exports its filtered entries as a CSV and records the export
 * itself. Administrators only.
 */
test.describe('US 5.2 Administrator audit log export (API)', () => {
  test.use({ persona: 'admin' });

  test('[test] AC4: the Audit log exports the filtered rows as CSV and the export is audited', async ({
    api,
    as,
    random,
  }) => {
    const unit = await freshBusinessUnit(api, random);
    const csv = await downloadDashboardCsv(api, '/api/admin/audit-log/export', {
      action: 'BUSINESS_UNIT_CREATED',
    });

    await test.step('Assert: the file is a named UTF-8 CSV with the Audit log columns', async () => {
      expect(csv.status).toBe(200);
      expect(csv.contentType).toContain('text/csv');
      expect(csv.fileName).toMatch(/^audit-log-\d{4}-\d{2}-\d{2}\.csv$/);
      expect(csv.hasBom).toBe(true);
      expect(csv.rows[0]).toEqual([
        'Time',
        'Actor',
        'Actor email',
        'On behalf of',
        'Action',
        'Entity',
        'Request ID',
        'Reason',
        'Rule keys',
        'Before',
        'After',
      ]);
    });

    await test.step('Assert: the filtered rows carry the created business unit', async () => {
      expect(csv.rows.length).toBeGreaterThan(1);
      expect(csv.rows.slice(1).every((row) => row[4] === 'BUSINESS_UNIT_CREATED')).toBe(true);
      const created = csv.rows.find((row) => row[10]?.includes(unit.code));
      expect(created, `A BUSINESS_UNIT_CREATED row for ${unit.code}`).toBeDefined();
    });

    await test.step('Assert: the export is audited with its filters and row count', async () => {
      const exports = await auditEntries(api, 'AUDIT_LOG_EXPORTED');
      const latest = exports[0];
      expect(latest, 'An AUDIT_LOG_EXPORTED entry').toBeDefined();
      const detail = await auditDetail(api, latest!.id);
      expect((detail.after as { rowCount?: number }).rowCount).toBe(csv.rows.length - 1);
      expect((detail.after?.filters as { action?: string[] }).action).toEqual([
        'BUSINESS_UNIT_CREATED',
      ]);
    });

    await test.step('Assert: a non-Administrator is refused the export', async () => {
      const observer = await as('observer');
      expect((await observer.raw('POST', '/api/admin/audit-log/export')).status()).toBe(403);
    });
  });
});
