import { config } from '@/config';
import { expect, test } from '@/fixtures/e2e.fixture';
import { upsertRequestType } from '@/api/config-releases';

const UPLOADED_TYPE_KEY = 'e2e-uploaded-type';

test.use({ persona: 'admin' });

test.describe('Configuration release upload (E2E, real app and backend)', () => {
  test('[test] an uploaded release adds a request type to Home and opens its form', async ({
    app,
    home,
    form,
    page,
    configReleases,
    random,
  }) => {
    test.skip(
      !config.isLocal,
      'Publishing a release replaces the live one for every user, so this runs on disposable local data only.'
    );
    test.setTimeout(180_000);

    const typeName = `[test] Uploaded request type ${random.digits(6)}`;
    const note = `[test] add ${UPLOADED_TYPE_KEY}`;

    await test.step('Arrange: no draft is left, and the live release is downloaded', async () => {
      await configReleases.discardDraft();
    });

    const live = await configReleases.live();
    const changed = upsertRequestType(live, {
      key: UPLOADED_TYPE_KEY,
      name: typeName,
      category: null,
      description: null,
      active: true,
      sections: [{ ref: 'problem-description', order: 1, mandatory: true }],
    });

    let published = false;
    try {
      const draft =
        await test.step('Act: the changed release is uploaded as the draft', async () => {
          const uploaded = await configReleases.upload(changed, live);
          expect(uploaded.startedAs).toBe('UPLOAD');
          expect(uploaded.startedFrom).toBe(live.number);
          return uploaded;
        });

      await test.step('Act: the draft validates and is published with a note', async () => {
        const validation = await configReleases.validate(draft.version);
        expect(validation.problems).toEqual([]);
        expect(validation.manualAssignmentNeeded).toEqual([]);

        await configReleases.publish(draft.version, note);
        published = true;
      });

      await test.step('Assert: Home offers the uploaded request type', async () => {
        await app.open('/');
        await expect(home.requestTypeCard(typeName)).toBeVisible();
      });

      await test.step('Assert: the uploaded request type opens its form', async () => {
        await home.requestTypeCard(typeName).click();
        await expect(page).toHaveURL(new RegExp(`/drafts/new\\?type=${UPLOADED_TYPE_KEY}`));
        await expect(form.headerTitle).toHaveText(typeName);
        await expect(form.textbox('Request name')).toBeVisible();
      });
    } finally {
      await configReleases.discardDraft();
      if (published) await configReleases.deactivateRequestType(UPLOADED_TYPE_KEY);
    }
  });
});
