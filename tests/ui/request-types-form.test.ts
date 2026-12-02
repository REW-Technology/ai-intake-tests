import { expect, test } from '@/fixtures/ui.fixture';
import { requestTypeForms, type RequestTypeKey } from '@/mocks';

import { mockRequestForm } from './ai-initiative.helpers';
import { evaluationFor } from './request-types.helpers';

const REQUEST_TYPES: {
  key: RequestTypeKey;
  name: string;
  optional: string[];
  mandatory: string[];
}[] = [
  {
    key: 'ai-initiative',
    name: 'AI Initiative',
    optional: ['Systems Involved', 'Data Dependencies'],
    mandatory: ['Feasibility', 'Funding Information'],
  },
  {
    key: 'data-access',
    name: 'Data Access',
    optional: ['Systems Involved', 'Funding Information'],
    mandatory: ['Data Dependencies'],
  },
  {
    key: 'system-integration',
    name: 'System Integration',
    optional: ['Funding Information'],
    mandatory: ['Systems Involved', 'Data Dependencies'],
  },
  {
    key: 'technology-procurement',
    name: 'Technology Procurement',
    optional: ['Feasibility', 'Systems Involved', 'Data Dependencies'],
    mandatory: ['Funding Information'],
  },
];

test.describe('Every request type — form rendering (UI, mocked)', () => {
  for (const type of REQUEST_TYPES) {
    test(`[test] ${type.name}: type-specific sections, optional marks and has_ai`, async ({
      app,
      form,
      mocks,
    }) => {
      await mockRequestForm(
        mocks,
        requestTypeForms[type.key],
        { key: type.key, name: type.name },
        { evaluate: (answers) => evaluationFor(type.key, answers) }
      );
      await app.open(`/drafts/new?type=${type.key}`);

      await expect(form.headerTitle).toHaveText(type.name);
      await expect.poll(() => form.stepperText('Problem Description')).not.toBeNull();

      await test.step('Assert: optional and mandatory sections', async () => {
        for (const name of type.optional) {
          await expect.poll(() => form.stepperText(name)).toContain('Optional');
        }
        for (const name of type.mandatory) {
          expect(await form.stepperText(name)).not.toContain('Optional');
        }
      });

      await test.step('Assert: vendor and New AI solution visibility', async () => {
        if (type.key === 'technology-procurement') {
          await expect.poll(() => form.stepperText('Vendor Information')).not.toBeNull();
        } else {
          await expect.poll(() => form.stepperText('Vendor Information')).toBeNull();
        }

        if (type.key === 'ai-initiative') {
          await expect.poll(() => form.stepperText('New AI solution')).not.toBeNull();
        } else {
          await expect.poll(() => form.stepperText('New AI solution')).toBeNull();
        }
      });

      await test.step('Assert: has_ai is shown only for non-AI request types', async () => {
        await form.openItem('Problem Description');
        const hasAi = app.currentPage.getByText('Does this request include an AI capability?');
        if (type.key === 'ai-initiative') {
          await expect(hasAi).toHaveCount(0);
        } else {
          await expect(hasAi).toBeVisible();
        }
      });

      if (type.key !== 'ai-initiative') {
        await test.step('Act: has_ai Yes shows New AI solution', async () => {
          await form.choose('Does this request include an AI capability?', 'Yes');
          await expect.poll(() => form.stepperText('New AI solution')).not.toBeNull();
        });
      }
    });
  }
});
