import { expect, test } from '@/fixtures/ui.fixture';
import {
  aiInitiativeForm,
  baseSections,
  dataAccessForm,
  evaluation,
  plusSection,
  stepSet,
  stepSetFrom,
} from '@/mocks';

import { mockAiInitiativeForm, mockRequestForm } from './ai-initiative.helpers';
import { evaluationFor } from './request-types.helpers';

/**
 * US 2.1 (UI, mocked): STEP sets stay hidden until their trigger, appear and disappear as answers change, say
 * why they appeared, can fire together, and follow the approved-vendor branch of the New vendor condition. The
 * server evaluation decides which sets fire (D4); these tests drive that decision with evaluation answers.
 */
test.describe('US 2.1 dynamic STEP triggering (UI, mocked)', () => {
  /** Waits until a stepper item is shown and returns its caption (the compact jump menu is handled by the page). */
  const shown = async (
    form: import('@/ui/pages').RequestFormPage,
    name: string
  ): Promise<string> => {
    await expect.poll(() => form.stepperText(name)).not.toBeNull();
    return (await form.stepperText(name)) as string;
  };

  const dataAccess = { key: 'data-access', name: 'Data Access' } as const;

  const evaluateDataAccess = (answers: Record<string, unknown>) => {
    const view = evaluationFor('data-access', answers);
    return ['CONFIDENTIAL', 'RESTRICTED'].includes(String(answers.data_sensitivity))
      ? { ...view, stepSets: [stepSetFrom(dataAccessForm, 'sensitive-data')] }
      : view;
  };

  test('[test] no STEP sets show before a trigger; Confidential or Restricted fires Sensitive data live', async ({
    app,
    form,
    mocks,
  }) => {
    await mockRequestForm(mocks, dataAccessForm, dataAccess, { evaluate: evaluateDataAccess });
    await app.open('/drafts/new?type=data-access');
    await shown(form, 'Problem Description');

    await test.step('Assert: no optional set is shown by default', async () => {
      for (const name of [
        'Sensitive data',
        'New vendor',
        'External data transfer',
        'New AI solution',
      ]) {
        await expect.poll(() => form.stepperText(name)).toBeNull();
      }
    });

    await test.step('Act: Data Sensitivity Classification = Confidential', async () => {
      await form.openItem('Risk Assessment');
      await form.choose('Data Sensitivity Classification', 'Confidential');
    });
    await test.step('Assert: Sensitive data appears with its reason and questions', async () => {
      await shown(form, 'Sensitive data');
      await form.openItem('Sensitive data');
      await expect(
        app.currentPage.getByText(
          'Because this involves confidential or restricted data, the following questions are required.'
        )
      ).toBeVisible();
      await expect(form.radioGroup('Security Impact Assessment')).toBeVisible();
      await expect(form.textbox('Justification')).toBeVisible();
    });

    await test.step('Act: Internal hides it, Restricted brings it back', async () => {
      await form.openItem('Risk Assessment');
      await form.choose('Data Sensitivity Classification', 'Internal');
      await expect.poll(() => form.stepperText('Sensitive data')).toBeNull();

      await form.choose('Data Sensitivity Classification', 'Restricted');
      await shown(form, 'Sensitive data');
    });
  });

  test('[test] several STEP sets fire together, each with its configured reason and questions', async ({
    app,
    form,
    mocks,
  }) => {
    const keys = [
      'new-ai-solution',
      'new-vendor',
      'sensitive-data',
      'external-data-transfer',
    ] as const;
    await mockAiInitiativeForm(mocks, {
      evaluate: () => evaluation({ stepSets: keys.map((key) => stepSet(key)) }),
    });
    await app.open('/drafts/new?type=ai-initiative');
    await shown(form, 'Problem Description');

    await test.step('Assert: all four sets are in the stepper at once', async () => {
      for (const key of keys) {
        const definition = aiInitiativeForm.stepSets.find((set) => set.key === key);
        if (!definition) throw new Error(`No ${key} in the captured form.`);
        await expect
          .poll(async () => (await form.stepperTexts()).join(' | '))
          .toContain(definition.title);
      }
    });

    for (const key of keys) {
      await test.step(`Assert: ${key} shows its reason and first question`, async () => {
        const definition = aiInitiativeForm.stepSets.find((set) => set.key === key);
        if (!definition) throw new Error(`No ${key} in the captured form.`);
        await form.openItem(definition.title);
        await expect(app.currentPage.getByText(definition.reasonText)).toBeVisible();
        const first = definition.fields[0];
        if (first) await expect(app.currentPage.getByText(first.label).first()).toBeVisible();
      });
    }
  });

  test('[test] New vendor fires for an unapproved or unsure vendor and clears for an approved one', async ({
    app,
    form,
    mocks,
  }) => {
    await mockAiInitiativeForm(mocks, {
      evaluate: (answers) => {
        const view = evaluationFor('ai-initiative', answers);
        if (answers.third_party !== true) return view;
        const sections = plusSection(baseSections(), 'vendor-information', [
          'vendor_name',
          'vendor_already_approved',
        ]);
        const needsVendor = ['NO', 'NOT_SURE'].includes(String(answers.vendor_already_approved));
        return {
          ...view,
          sections,
          stepSets: needsVendor
            ? [stepSet('new-ai-solution'), stepSet('new-vendor')]
            : [stepSet('new-ai-solution')],
        };
      },
    });
    await app.open('/drafts/new?type=ai-initiative');
    await form.openItem('Risk Assessment');
    await form.choose('Third-Party Involvement', 'Yes');
    await shown(form, 'Vendor Information');

    const approved = 'Is this vendor already approved at DLR, and covered by an existing contract?';
    await test.step('Act: No triggers New vendor', async () => {
      await form.openItem('Vendor Information');
      await form.choose(approved, 'No');
      await shown(form, 'New vendor');
    });

    await test.step('Assert: Not sure keeps New vendor', async () => {
      await form.choose(approved, 'Not sure');
      expect(await shown(form, 'New vendor')).not.toBeNull();
    });

    await test.step('Assert: an already approved vendor removes New vendor', async () => {
      await form.choose(approved, 'Yes');
      await expect.poll(() => form.stepperText('New vendor')).toBeNull();
    });
  });
});
