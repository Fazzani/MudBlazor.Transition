const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const observer = typeof IntersectionObserver === 'function'
    ? new IntersectionObserver(entries => {
        for (const { target, isIntersecting } of entries) target.updateIntersection(isIntersecting);
    })
    : null;

const entranceFrames = {
    'slide-up': { translate: '0 var(--mt-shift, 6px)' },
    'slide-left': { translate: 'var(--mt-shift, 6px) 0' },
    scale: { scale: 0.97 },
    'blur-in': { filter: 'blur(4px)' }
};

class MotionReveal extends HTMLElement {
    static observedAttributes = ['data-effects', 'data-once'];

    #hasRevealed = false;
    #animations = new Set();
    #cancelAnimations = () => {
        for (const animation of this.#animations) animation.cancel();
        this.#animations.clear();
    };

    connectedCallback() {
        this.addEventListener('focusin', this.#cancelAnimations);
        reducedMotion.addEventListener('change', this.#cancelAnimations);
        this.#observe();
    }

    disconnectedCallback() {
        observer?.unobserve(this);
        this.removeEventListener('focusin', this.#cancelAnimations);
        reducedMotion.removeEventListener('change', this.#cancelAnimations);
        this.removeAttribute('data-reveal-ready');
        this.removeAttribute('data-revealed');
        this.#cancelAnimations();
    }

    attributeChangedCallback() {
        if (this.isConnected) this.#observe();
    }

    #observe() {
        if (!observer || this.dataset.effects !== 'on') {
            observer?.unobserve(this);
            this.removeAttribute('data-reveal-ready');
            this.removeAttribute('data-revealed');
            this.#cancelAnimations();
            return;
        }

        this.setAttribute('data-reveal-ready', '');
        if (this.dataset.once === 'true' && this.#hasRevealed) {
            this.setAttribute('data-revealed', '');
            observer.unobserve(this);
            return;
        }

        observer.observe(this);
    }

    updateIntersection(isIntersecting) {
        if (!this.hasAttribute('data-reveal-ready')) return;

        if (!isIntersecting) {
            if (this.dataset.once === 'false') {
                this.removeAttribute('data-revealed');
                this.#cancelAnimations();
            }
            return;
        }
        if (this.hasAttribute('data-revealed')) return;

        this.setAttribute('data-revealed', '');
        this.#hasRevealed = true;
        if (this.dataset.once === 'true') observer.unobserve(this);
        if (!reducedMotion.matches && !this.matches(':focus-within') && this.animate) this.#animateEntrance();
    }

    #animateEntrance() {
        const style = getComputedStyle(this);
        const durationToken = style.getPropertyValue('--mt-duration-enter').trim();
        const duration = Number.parseFloat(durationToken) * (durationToken.endsWith('ms') ? 1 : 1000);
        const easing = style.getPropertyValue('--mt-ease-out').trim() || 'ease-out';
        const stagger = Number(this.dataset.staggerMs) || 0;
        const targets = stagger > 0 && this.children.length ? [...this.children] : [this];
        const initialFrame = { offset: 0, opacity: 0, ...entranceFrames[this.dataset.transition] };

        targets.forEach((element, index) => {
            const animation = element.animate(initialFrame, {
                duration: Number.isFinite(duration) ? duration : 200,
                delay: Math.min(index * stagger, 1000),
                easing,
                fill: 'backwards'
            });
            this.#animations.add(animation);
            const forget = () => this.#animations.delete(animation);
            animation.finished.then(forget, forget);
        });
    }
}

customElements.define('motion-reveal', MotionReveal);
