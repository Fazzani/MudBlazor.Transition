// Exercise the real .NET streaming client against a loopback-only Chat Completions fixture.
const assert = require('node:assert/strict');
const { spawn } = require('node:child_process');
const http = require('node:http');
const { once } = require('node:events');
const { chromium } = require('playwright');

async function run() {
    let request;
    const provider = http.createServer(async (req, res) => {
        let body = '';
        for await (const chunk of req) body += chunk;
        request = JSON.parse(body);
        res.writeHead(200, { 'Content-Type': 'text/event-stream' });
        const chunks = [
            '{"id":"heading","type":"Heading","props":{"text":"Local ',
            'agent"}}\n{"id":"plot","type":"MotionBarChart","props":{"Label":"Latency"},',
            '"data":{"Values":"api","Labels":"api"}}'
        ];
        for (const content of chunks) {
            const event = { id: 'test', object: 'chat.completion.chunk', created: 1, model: 'fixture',
                choices: [{ index: 0, delta: { role: 'assistant', content }, finish_reason: null }] };
            res.write('data: ' + JSON.stringify(event) + '\n\n');
        }
        res.end('data: [DONE]\n\n');
    });
    provider.listen(0, '127.0.0.1');
    await once(provider, 'listening');
    const app = spawn(process.env.DOTNET_BIN || 'dotnet', ['Synker.MudMotion.Playground.dll', '--urls', 'http://127.0.0.1:0'], {
        cwd: process.argv[2], env: { ...process.env, DOTNET_ENVIRONMENT: 'Development',
            Generative__ApiKey: 'fixture', Generative__Model: 'fixture',
            Generative__Endpoint: 'http://127.0.0.1:' + provider.address().port + '/v1' }
    });
    app.stderr.pipe(process.stderr);
    let browser;
    try {
        const url = await new Promise((resolve, reject) => {
            const timer = setTimeout(() => reject(new Error('Server startup timed out')), 15000);
            app.stdout.on('data', data => {
                const address = data.toString().match(/Now listening on: (http:\/\/127\.0\.0\.1:\d+)/);
                if (address) { clearTimeout(timer); resolve(address[1]); }
            });
        });
        browser = await chromium.launch(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : { channel: 'chrome' });
        const page = await browser.newPage();
        page.setDefaultTimeout(10000);
        await page.goto(url + '/generative');
        await page.getByRole('checkbox').check();
        await page.getByRole('button', { name: 'Generate', exact: true }).click();
        await page.getByText('Local agent', { exact: true }).waitFor();
        await page.locator('[data-id=plot] [data-motion-chart=bar]').waitFor();
        assert.equal(request.stream, true);
        assert.ok(JSON.stringify(request.messages).includes('MotionBarChart'));
        assert.ok(!JSON.stringify(request.messages).includes('680'));
        console.log('Agent Framework · local Chat Completions streaming passed');
    } finally {
        app.kill();
        provider.close();
        if (browser) await browser.close();
    }
}

run().catch(error => { console.error(error); process.exitCode = 1; });
