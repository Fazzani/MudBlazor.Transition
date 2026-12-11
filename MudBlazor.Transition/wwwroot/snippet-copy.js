// Keep clipboard access in the original click, including on Blazor Server.
customElements.define('snippet-copy', class extends HTMLElement {
    connectedCallback() {
        this.addEventListener('click', this);
    }

    disconnectedCallback() {
        this.removeEventListener('click', this);
        clearTimeout(this.timer);
    }

    async handleEvent(event) {
        if (!event.target.closest('button') || this.dataset.state === 'pending') return;
        clearTimeout(this.timer);
        const source = document.getElementById(this.dataset.source);
        this.setStatus('pending', this.dataset.copyPending ?? 'Copying…');
        try {
            await navigator.clipboard.writeText(source.value ?? source.textContent);
            this.setStatus('ok', this.dataset.copySuccess ?? 'Copied');
        } catch {
            this.setStatus('error', this.dataset.copyError ?? 'Copy denied');
            source?.select?.();
        }
        this.timer = setTimeout(() => this.setStatus('idle', ''), 2000);
    }

    setStatus(state, message) {
        this.dataset.state = state;
        this.querySelector('[role=status]').textContent = message;
    }
});
