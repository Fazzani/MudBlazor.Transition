const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright');

const assets = path.join(__dirname, '../MudBlazor.Transition/wwwroot');
const moduleUrl = `data:text/javascript;base64,${fs.readFileSync(path.join(assets, 'surfaces.js')).toString('base64')}`;
const nextFrame = () => new Promise(requestAnimationFrame);

async function checkSurfaces(browser, reducedMotion) {
    const page = await browser.newPage({ reducedMotion });
    const normal = reducedMotion === 'no-preference';
    try {
        await page.setContent(`
            <style>
                nav { display: grid; }
                nav a, .mud-snackbar, td { min-height: 32px; height: 32px; }
                #mud-snackbar-container { position: fixed; bottom: 24px; }
            </style>
            <main class="motion-surfaces">
                <nav class="mud-navmenu">
                    <a class="mud-nav-link active" href="#first">First</a>
                    <a class="mud-nav-link" href="#second">Second</a>
                </nav>
                <div id="mud-snackbar-container">
                    <div class="mud-snackbar">First</div>
                    <div class="mud-snackbar">Second</div>
                </div>
                <div class="mud-dialog"><button class="motion-dismiss">Dismiss</button></div>
            </main>
            <nav class="mud-navmenu"><a class="mud-nav-link active">Outside scope</a></nav>`);
        await page.addStyleTag({ path: path.join(assets, 'surfaces.css') });
        await page.evaluate(url => import(url).then(() => null), moduleUrl);

        const nav = await page.evaluate(async () => {
            const [first, second] = document.querySelectorAll('main nav a');
            first.classList.remove('active');
            second.classList.add('active');
            await new Promise(requestAnimationFrame);
            return {
                activeMarker: getComputedStyle(second, '::before').content,
                oldMarker: getComputedStyle(first, '::before').content,
                outsideMarker: getComputedStyle(document.querySelector('body > nav a'), '::before').content,
                moves: document.getAnimations().filter(animation => animation.effect.pseudoElement === '::before')
                    .map(animation => ({ target: animation.effect.target === second, start: animation.effect.getKeyframes()[0].translate }))
            };
        });
        assert.equal(nav.activeMarker, '""');
        assert.equal(nav.oldMarker, 'none');
        assert.equal(nav.outsideMarker, 'none');
        assert.deepEqual(nav.moves, normal ? [{ target: true, start: '0px -32px' }] : []);

        await page.locator('main').evaluate(main => main.insertAdjacentHTML('beforeend', `
            <table class="mud-table-root"><tbody class="mud-table-body">
                <tr class="mud-table-row"><td>A</td></tr>
                <tr class="mud-table-row"><td>B</td></tr>
                <tr class="mud-table-row"><td>C</td></tr>
            </tbody></table>`));
        await page.evaluate(nextFrame);
        const table = page.locator('tbody');
        const moved = await table.evaluate(async body => {
            const [first, second, third] = body.rows;
            body.prepend(third);
            first.remove();
            await new Promise(requestAnimationFrame);
            return {
                order: [...body.rows].map(row => row.textContent),
                animations: [second, third].map(row => row.getAnimations().filter(animation => animation.effect.getKeyframes()[0].translate).length)
            };
        });
        assert.deepEqual(moved.order, ['C', 'B']);
        assert.deepEqual(moved.animations, normal ? [0, 1] : [0, 0]);

        const stacked = await page.locator('#mud-snackbar-container').evaluate(async stack => {
            const [first, second] = stack.children;
            second.remove();
            await new Promise(requestAnimationFrame);
            const movement = first.getAnimations().find(animation => animation.effect.getKeyframes()[0].translate);
            return { sameNode: stack.firstElementChild === first, movedBy: movement?.effect.getKeyframes()[0].translate };
        });
        assert.deepEqual(stacked, { sameNode: true, movedBy: normal ? '0px -32px' : undefined });

        const button = page.getByRole('button', { name: 'Dismiss' });
        await button.hover();
        await page.mouse.down();
        assert.equal(await button.evaluate(element => getComputedStyle(element).scale), normal ? '0.96' : 'none');
        await page.mouse.up();
    } finally {
        await page.close();
    }
}

async function checkAllSurfaces(browser) {
    await checkSurfaces(browser, 'no-preference');
    await checkSurfaces(browser, 'reduce');
    console.log('Surfaces: active navigation marker, table reorder, snackbar stack, press feedback, reduced motion');
}

module.exports = checkAllSurfaces;

if (require.main === module) {
    (async () => {
        const browser = await chromium.launch({ channel: 'chrome' });
        try {
            await checkAllSurfaces(browser);
        } finally {
            await browser.close();
        }
    })().catch(error => {
        console.error(error);
        process.exitCode = 1;
    });
}
