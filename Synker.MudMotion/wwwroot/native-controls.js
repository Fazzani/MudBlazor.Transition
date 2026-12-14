// Pops the icon of a native MudBlazor checkbox, radio or rating when its value changes inside .motion-surfaces.
// Checkboxes and radios are watched through their state classes, which MudBlazor updates for mouse, touch and keyboard.
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function timing(element) {
    const style = getComputedStyle(element);
    const value = style.getPropertyValue('--mt-duration-enter').trim();
    const number = parseFloat(value);
    const enter = !Number.isFinite(number) ? 200 : value.endsWith('ms') ? number : number * 1000;
    return { duration: enter * 1.2, easing: style.getPropertyValue('--mt-ease-out').trim() || 'ease-out' };
}

function pop(control, icon) {
    if (!icon || reducedMotion.matches || !control.closest('.motion-surfaces')) return;
    if (control.closest('.motion-scope[data-motion-effects="off"]')) return;
    const { duration, easing } = timing(control);
    if (duration <= 0) return;
    icon.getAnimations().forEach(animation => animation.cancel());
    icon.animate([{ scale: .82 }, { scale: 1.08, offset: .55 }, { scale: 1 }], { duration, easing });
}

function stateOf(classes, checkbox) {
    const list = ` ${classes ?? ''} `;
    if (!checkbox) return list.includes(' mud-checked ') ? 'checked' : '';
    return list.includes(' mud-checkbox-true ') ? 'true' : list.includes(' mud-checkbox-false ') ? 'false' : 'null';
}

new MutationObserver(changes => {
    for (const { target, oldValue } of changes) {
        if (!(target instanceof HTMLElement)) continue;
        const checkbox = target.classList.contains('mud-ripple-checkbox');
        if (!checkbox && !target.classList.contains('mud-ripple-radio')) continue;
        const state = stateOf(target.className, checkbox);
        if (state === stateOf(oldValue, checkbox)) continue;
        // A radio pops when it becomes selected, not when it loses the selection.
        if (!checkbox && state !== 'checked') continue;
        pop(target, target.querySelector('svg'));
    }
}).observe(document.documentElement, { subtree: true, attributes: true, attributeFilter: ['class'], attributeOldValue: true });

document.addEventListener('change', event => {
    const input = event.target;
    if (input instanceof HTMLInputElement && input.matches('.mud-rating-input')) {
        pop(input, input.closest('.mud-rating-item')?.querySelector('svg'));
    }
});
