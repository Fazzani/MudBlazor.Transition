const charts = new WeakMap();
const duration = 360;

export function enhanceChartNumbers(element) {
    disconnectChartNumbers(element);
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const rows = new Map();
    let formatter;
    let integerFormatter;
    let scientificFormatter;
    let locale;
    let frame = 0;

    function update(time) {
        let pending = false;
        for (const row of rows.values()) {
            if (row.started === null) continue;

            const progress = reducedMotion.matches || element.dataset.effects !== 'on'
                ? 1
                : Math.max(0, Math.min((time - row.started) / duration, 1));
            if (progress === 1) {
                row.current = row.target;
                row.visible.textContent = row.exact.textContent;
                row.started = null;
                continue;
            }

            const eased = 1 - (1 - progress) ** 3;
            row.current = row.from * (1 - eased) + row.target * eased;
            const magnitude = Math.abs(row.current);
            const numericFormat = magnitude >= 1e9 || (magnitude > 0 && magnitude < 1e-4)
                ? scientificFormatter
                : row.integer ? integerFormatter : formatter;
            row.visible.textContent = numericFormat.format(row.current);
            pending = true;
        }
        frame = pending ? requestAnimationFrame(update) : 0;
    }

    function sync() {
        if (locale !== element.dataset.locale) {
            locale = element.dataset.locale;
            // .NET "G" formatting has no group separators; matching it keeps the final frame from jumping.
            formatter = new Intl.NumberFormat(locale || undefined, { maximumSignificantDigits: 4, useGrouping: false });
            integerFormatter = new Intl.NumberFormat(locale || undefined, { maximumFractionDigits: 0, useGrouping: false });
            scientificFormatter = new Intl.NumberFormat(locale || undefined, { notation: 'scientific', maximumSignificantDigits: 4 });
        }

        for (const node of rows.keys()) {
            if (!element.contains(node)) rows.delete(node);
        }

        for (const node of element.querySelectorAll('.motion-chart-number')) {
            const target = Number(node.dataset.value);
            const existing = rows.get(node);
            if (existing) {
                if (existing.target !== target) {
                    existing.from = existing.current;
                    existing.integer = Number.isInteger(existing.target) && Number.isInteger(target);
                    existing.target = target;
                    existing.started = performance.now();
                } else if (existing.started === null && existing.visible.textContent !== existing.exact.textContent) {
                    existing.visible.textContent = existing.exact.textContent;
                }
                continue;
            }

            const exact = node.querySelector('.motion-chart-number__exact');
            const visible = node.querySelector('.motion-chart-number__animated');
            visible.textContent = exact.textContent;
            rows.set(node, { exact, visible, current: target, target, started: null });
        }

        if (!frame && [...rows.values()].some(row => row.started !== null)) {
            frame = requestAnimationFrame(update);
        }
    }

    const observer = new MutationObserver(records => {
        if (records.some(record => !record.target.closest('.motion-chart-number__animated'))) sync();
    });
    sync();
    observer.observe(element, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-value', 'data-effects', 'data-locale']
    });
    element.dataset.chartNumbersReady = '';
    charts.set(element, () => {
        observer.disconnect();
        cancelAnimationFrame(frame);
        delete element.dataset.chartNumbersReady;
    });
}

export function disconnectChartNumbers(element) {
    charts.get(element)?.();
    charts.delete(element);
}
