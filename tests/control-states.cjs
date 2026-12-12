const assert = require('node:assert/strict');

module.exports = async function checkControlStates(page) {
    const sample = page.locator('.catalog-samples .interaction-sample').first();
    const stage = sample.locator('.interaction-stage');
    const input = sample.locator('textarea');
    const savedMotion = await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
    await sample.getByRole('button', { name: 'Code', exact: true }).click();
    const original = await input.inputValue();

    try {
        await page.emulateMedia({ reducedMotion: 'no-preference' });
        await input.fill(`
            <MotionButton Class="app-save" Variant="Variant.Outlined" Size="Size.Small" ShowControls="true" Effects="true">Enregistrer</MotionButton>
            <MotionButton Class="app-busy" StartIcon="@Icons.Material.Outlined.Search" Busy="true">Envoi</MotionButton>
            <MotionButton Succeeded="true">Accepté</MotionButton>
            <MotionButton Succeeded="false">Refusé</MotionButton>
            <MotionIconButton Class="app-refresh" Label="Actualiser" Busy="true" Size="Size.Small" Icon="@Icons.Material.Outlined.Refresh" />
            <MotionSwitch Class="app-switch" Label="Mode compact" Size="Size.Small" Value="true" />
            <MotionProgress Class="app-progress" ProgressLabel="Traitement" Value="45" />
        `);

        const save = stage.locator('button.app-save.mud-button-outlined-size-small');
        await save.waitFor();
        await save.press('Enter');
        await stage.getByRole('status').filter({ hasText: 'Activations : 1' }).waitFor();
        assert.ok(await save.evaluate(el => el === document.activeElement));
        await save.press('Space');
        await stage.getByRole('status').filter({ hasText: 'Activations : 2' }).waitFor();
        assert.ok(await save.evaluate(el => el === document.activeElement));

        const busy = stage.locator('button.app-busy[aria-busy="true"]');
        assert.ok(await busy.isDisabled());
        assert.equal(await busy.locator('.mud-icon-root').count(), 1);
        await stage.getByRole('status').getByText('Succès', { exact: true }).waitFor({ state: 'attached' });
        await stage.getByRole('status').getByText('Erreur', { exact: true }).waitFor({ state: 'attached' });

        const refresh = stage.getByRole('button', { name: 'Actualiser', exact: true });
        assert.ok(await refresh.isDisabled());
        assert.equal(await refresh.getAttribute('aria-busy'), 'true');
        assert.ok(await refresh.evaluate(el => el.classList.contains('app-refresh') && el.classList.contains('mud-icon-button-size-small')));
        const spinner = refresh.locator('.motion-control-spin');
        assert.equal(await spinner.evaluate(el => getComputedStyle(el).animationName), 'motion-control-spin');

        const toggle = stage.locator('.app-switch input[type=checkbox]');
        assert.ok(await toggle.isChecked());
        await toggle.press('Space');
        await stage.locator('.app-switch input[type=checkbox]:not(:checked)').waitFor({ state: 'attached' });
        assert.ok(await toggle.evaluate(el => el === document.activeElement));

        const progress = stage.getByRole('progressbar', { name: 'Traitement', exact: true });
        assert.equal(await progress.getAttribute('aria-valuenow'), '45');
        assert.ok(await progress.evaluate(el => el.classList.contains('app-progress')));
        assert.equal(await stage.getByRole('button', { name: 'Avancer', exact: true }).count(), 0);
        assert.equal(await stage.getByRole('button', { name: 'Réinitialiser', exact: true }).count(), 0);

        await page.emulateMedia({ reducedMotion: 'reduce' });
        assert.equal(await spinner.evaluate(el => getComputedStyle(el).animationName), 'none');
        assert.equal(await progress.locator('.mud-progress-linear-bar').evaluate(el => getComputedStyle(el).transitionDuration), '0s');
        assert.equal(await sample.locator('.snippet-error').textContent(), '');
    } finally {
        await page.emulateMedia({ reducedMotion: savedMotion ? 'reduce' : 'no-preference' });
        await sample.getByRole('button', { name: 'Réinitialiser le code' }).click();
        await page.waitForFunction(({ id, original }) => document.getElementById(id).value === original,
            { id: await input.getAttribute('id'), original });
        await sample.getByRole('button', { name: 'Masquer', exact: true }).click();
        await input.waitFor({ state: 'hidden' });
    }
    console.log('États des contrôles vérifiés au clavier, avec et sans mouvement réduit.');
};
