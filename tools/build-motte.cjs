const fs = require('node:fs/promises');
const { build } = require('esbuild');

// Bot Avatars 0.2.2. Only fetch the Canvas implementation, never the React entry point.
const source = 'https://raw.githubusercontent.com/Jakubantalik/Libraries.dev/d06640864eb4adc2fe240f899a44ee6210779782/packages/bot-avatars';

async function download(file) {
    const response = await fetch(`${source}/${file}`);
    if (!response.ok) throw new Error(`${file}: HTTP ${response.status}`);
    return response.text();
}

async function bundle() {
    const dir = '.local/canvas/src';
    await fs.mkdir(dir, { recursive: true });
    const modules = ['engine', 'draw', 'color', 'plastic', 'wear', 'mesh', 'shapes', 'presets'];
    await Promise.all(modules.map(async name => {
        const code = await download(`src/${name}.ts`);
        await fs.writeFile(`${dir}/${name}.ts`, code);
    }));
    const result = await build({
        stdin: {
            contents: `export { Sim, restPose } from './engine';
                       export { draw, OVERSCAN, RISE } from './draw';
                       export { botAvatarPresets } from './presets';
                       export { SHAPE_PATHS, SHAPE_PARTS } from './shapes';
                       export { autoInk } from './color';`,
            resolveDir: dir
        },
        bundle: true,
        format: 'esm',
        minify: true,
        metafile: true,
        write: false,
        banner: { js: `/*! ${await download('LICENSE')} */` }
    });
    if (Object.keys(result.metafile.inputs).some(file => file.includes('node_modules/')))
        throw new Error('The Canvas renderer must not bundle npm packages.');
    await fs.writeFile('MudBlazor.Transition/wwwroot/bot-avatars.min.js', result.outputFiles[0].contents);
}

bundle().catch(error => {
    console.error(error);
    process.exitCode = 1;
});
