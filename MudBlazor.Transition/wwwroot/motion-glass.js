import { createLiquidGlass } from './liquid-glass.js';

// The library owns only this decorative layer, never the Blazor controls.
customElements.define('motion-glass', class extends HTMLElement {
    connectedCallback() {
        this.glass = createLiquidGlass(this, {
            radius: parseFloat(getComputedStyle(this).borderTopLeftRadius),
            bezelWidth: 14, glassThickness: Number(this.dataset.thickness), refractiveIndex: 1.65,
            blur: Number(this.dataset.blur), saturation: 1.45, specularSlope: .45
        });

        const stage = this.closest('.map-stage');
        const reduced = matchMedia('(prefers-reduced-motion: reduce), (prefers-reduced-transparency: reduce), (forced-colors: active)');
        this.events = new AbortController();
        const { signal } = this.events;
        const ripple = () => {
            if (reduced.matches) return;
            const start = performance.now();
            const frame = now => {
                const t = Math.min(1, Math.max(0, (now - start) / 760));
                const wave = reduced.matches ? 0 : Math.sin(t * Math.PI * 4) * (1 - t) ** 2;
                this.style.scale = wave ? `${1 - .028 * wave} ${1 + .14 * wave}` : '';
                const map = this.querySelector('feDisplacementMap');
                if (map) {
                    map.dataset.rest ??= map.getAttribute('scale');
                    map.setAttribute('scale', map.dataset.rest * (1 + .75 * wave));
                }
                if (t < 1 && !reduced.matches) this.frame = requestAnimationFrame(frame);
            };
            cancelAnimationFrame(this.frame);
            this.frame = requestAnimationFrame(frame);
        };
        const reflect = event => {
            if (reduced.matches) return;
            const bounds = stage.getBoundingClientRect();
            this.style.setProperty('--glint', `${100 * (event.clientX - bounds.left) / bounds.width}%`);
        };
        stage.addEventListener('pointermove', reflect, { signal });
        stage.addEventListener('pointerdown', event => {
            reflect(event);
            ripple();
        }, { signal });
        stage.addEventListener('click', event => {
            if (!event.detail && event.target.closest('.motion-pin')) ripple();
        }, { signal });
        ripple();
    }

    disconnectedCallback() {
        this.events.abort();
        cancelAnimationFrame(this.frame);
        this.glass?.destroy();
    }
});
