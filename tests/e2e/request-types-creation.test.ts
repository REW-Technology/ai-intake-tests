import { expect, test } from '@/fixtures/e2e.fixture';
import { uniqueRequestName } from '@/ui/helpers/ai-initiative';
import { fillRequiredRequest, type RequestTypeKey } from '@/ui/helpers/request-types';

const REQUEST_TYPES: {
  key: RequestTypeKey;
  name: string;
  optional: string[];
  mandatory: string[];
  hasAiQuestion: boolean;
}[] = [
  {
    key: 'ai-initiative',
    name: 'AI Initiative',
    optional: ['Systems Involved', 'Data Dependencies'],
    mandatory: ['Feasibility', 'Funding Information'],
    hasAiQuestion: false,
  },
  {
    key: 'data-access',
    name: 'Data Access',
    optional: ['Systems Involved', 'Funding Information'],
    mandatory: ['Data Dependencies'],
    hasAiQuestion: true,
  },
  {
    key: 'system-integration',
    name: 'System Integration',
    optional: ['Funding Information'],
    mandatory: ['Systems Involved', 'Data Dependencies'],
    hasAiQuestion: true,
  },
  {
    key: 'technology-procurement',
    name: 'Technology Procurement',
    optional: ['Feasibility', 'Systems Involved', 'Data Dependencies'],
    mandatory: ['Funding Information'],
    hasAiQuestion: true,
  },
];

test.describe('Every request type — request creation', () => {
  for (const type of REQUEST_TYPES) {
    test(`[test] requester creates and submits a ${type.name}`, async ({
      app,
      home,
      form,
      review,
      submitted,
      myRequests,
      random,
    }) => {
      const title = uniqueRequestName(`${type.key}-${test.info().project.name}`, random);
      await app.open();
      await home.requestTypeCard(type.name).click();
      await expect(form.headerTitle).toHaveText(type.name);
      await expect(app.currentPage).toHaveURL(new RegExp(`/drafts/new\\?type=${type.key}$`));

      await test.step('Assert: type-specific sections and has_ai', async () => {
        for (const name of type.optional) {
          await expect.poll(() => form.stepperText(name)).toContain('Optional');
        }
        for (const name of type.mandatory) {
          expect(await form.stepperText(name)).not.toContain('Optional');
        }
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

      await test.step('Act: fill every visible section and save', async () => {
        await fillRequiredRequest(form, type.key, title, {
          random,
          businessUnitQuery: 'Test Unit Alpha',
        });
      });

      await test.step('Assert: nothing is outstanding and Submit is enabled', async () => {
        await form.openReview();
        await expect(review.outstanding).toHaveCount(0);
        await review.expectSubmitEnabled();
      });

      let requestId = '';
      await test.step('Act: Submit request', async () => {
        await review.submit();
        requestId = await submitted.requestId();
      });

      await test.step('Assert: the Request ID and My requests row', async () => {
        expect(requestId).toMatch(/^[A-Z]{2,3}-\d{4}-\d{5,}$/);
        await expect(submitted.requestTitle(title)).toBeVisible();
        await app.open('/my-requests');
        const row = myRequests.request(title);
        await expect(row).toBeVisible();
        await expect(row).toContainText(requestId);
        await expect(row).toContainText(type.name);
      });
    });
  }
});
