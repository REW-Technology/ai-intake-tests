import { expect, test } from '@/fixtures/e2e.fixture';
import { dateParts } from '@/test-data';
import { fillRequiredAiInitiative, uniqueRequestName } from '@/ui/helpers/ai-initiative';
import { RequestDetailPage } from '@/ui/pages';

/**
 * US 4.1 (e2e): the requester records several value drivers and two KPIs, and the reviewer reads the Business
 * Value and KPI Definition sections on the submitted request (AC1 to AC4).
 */
test.describe('Business value journey', () => {
  test('[test] requester records value drivers and two KPIs, and the reviewer reads them', async ({
    app,
    home,
    form,
    review,
    submitted,
    random,
    openAs,
  }) => {
    const title = uniqueRequestName(`business-value-${test.info().project.name}`, random);
    const revenue = random.int(20_000, 900_000);
    const risk = random.sentence();
    const secondMetric = random.words(3);
    const secondMethod = random.sentence();
    const secondBaseline = random.int(0, 100);
    const secondTarget = random.int(101, 10_000);
    const secondUnit = random.pick(['%', 'requests', 'days']);
    const secondDate = dateParts(random.futureDate(30, 400));

    await test.step('Act: requester submits with Revenue Growth, Risk Mitigation and Cost Reduction', async () => {
      await app.open();
      await home.requestTypeCard('AI Initiative').click();
      await expect(form.headerTitle).toHaveText('AI Initiative');
      await fillRequiredAiInitiative(form, title, { sensitiveData: true, random });

      await form.openItem('Business Value');
      await form.check('Primary Value Driver', 'Revenue Growth');
      await form.check('Primary Value Driver', 'Risk Mitigation');
      await form.choose('Revenue Impact', 'Increase');
      await form.fillNumber('Estimated revenue value', revenue);
      await form.choose('Risk Mitigation Level', 'High');
      await form.fill('Risk mitigation description', risk);

      await form.openItem('KPI Definition');
      await form.addKpi();
      const kpi = form.kpiGroup;
      await kpi.getByRole('textbox', { name: 'Metric Name' }).nth(1).fill(secondMetric);
      await kpi
        .getByRole('spinbutton', { name: 'Baseline Value' })
        .nth(1)
        .fill(String(secondBaseline));
      await kpi.getByRole('spinbutton', { name: 'Target Value' }).nth(1).fill(String(secondTarget));
      await kpi.getByRole('textbox', { name: 'Unit', exact: true }).nth(1).fill(secondUnit);
      const targetDate = kpi.getByRole('group', { name: 'Target Date' }).nth(1);
      await targetDate.getByRole('spinbutton', { name: 'Month' }).click();
      await app.currentPage.keyboard.type(`${secondDate.month}${secondDate.day}${secondDate.year}`);
      await kpi.getByRole('textbox', { name: 'Measurement Method' }).nth(1).fill(secondMethod);
      const owner = kpi.getByRole('combobox', { name: 'Metric Owner' }).nth(1);
      await owner.click();
      await owner.fill('Local');
      await app.currentPage.getByRole('option').first().click();

      await form.openReview();
      await review.submit();
    });

    const requestId = await submitted.requestId();
    const requestUuid = /\/requests\/([0-9a-f-]+)\//.exec(app.currentPage.url())?.[1];
    if (!requestUuid) throw new Error(`No request id in ${app.currentPage.url()}`);

    const reviewer = await openAs('reviewerTech');
    try {
      const detail = new RequestDetailPage(reviewer.page);
      await reviewer.app.open(`/requests/${requestUuid}`);
      await expect(detail.requestIdText).toHaveText(requestId);
      await detail.openTab('Details');

      await test.step('Assert: the reviewer reads the value drivers and their answers', async () => {
        await expect(
          reviewer.page.getByRole('heading', { name: 'Business Value', exact: true })
        ).toBeVisible();
        await expect(
          reviewer.page.getByText('Revenue Growth', { exact: false }).first()
        ).toBeVisible();
        await expect(
          reviewer.page.getByText('Risk Mitigation', { exact: false }).first()
        ).toBeVisible();
        await expect(reviewer.page.getByText(risk)).toBeVisible();
        await expect(
          reviewer.page.getByText(revenue.toLocaleString('en-US'), { exact: false })
        ).toBeVisible();
      });

      await test.step('Assert: both KPI entries are listed with their fields', async () => {
        await expect(
          reviewer.page.getByRole('heading', { name: 'KPI Definition', exact: true })
        ).toBeVisible();
        await expect(reviewer.page.getByText('Entry 1', { exact: true })).toBeVisible();
        await expect(reviewer.page.getByText('Entry 2', { exact: true })).toBeVisible();
        await expect(reviewer.page.getByText(secondMetric, { exact: true })).toBeVisible();
        await expect(reviewer.page.getByText(secondMethod, { exact: true })).toBeVisible();
        await expect(reviewer.page.getByText(secondUnit, { exact: true }).first()).toBeVisible();
        await expect(reviewer.page.getByText('Metric Owner').first()).toBeVisible();
      });
    } finally {
      await reviewer.close();
    }
  });
});
