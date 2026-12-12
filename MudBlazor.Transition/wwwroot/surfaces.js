const navSelector = 'nav.mud-navmenu';
const activeLinkSelector = 'a.mud-nav-link.active:not(.mud-nav-link-disabled)';
const stackSelector = '#mud-snackbar-container';
const groupsSelector = `${navSelector}, .mud-table-root > .mud-table-body:not(.mud-table-body-virtualized), ${stackSelector}`;
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const scopes = new WeakMap();
const easing = 'cubic-bezier(.2, .75, .25, 1)';

function stackPositions(group) {
    const snackbar = group.matches(stackSelector);
    const selector = snackbar ? '.mud-snackbar' : '.mud-table-row';
    const limit = snackbar ? 8 : 24;
    // Bottom-aligned stacks can move their origin as the number of notifications changes.
    const stackTop = snackbar ? group.getBoundingClientRect().top : 0;
    const positions = new Map();
    for (const item of group.children) {
        if (item.matches(selector)) positions.set(item, stackTop + item.offsetTop);
        if (positions.size === limit) break;
    }
    return positions;
}

function remainingTravel(entry) {
    const progress = entry?.animation.effect.getComputedTiming().progress;
    return progress == null ? 0 : entry.distance * (1 - progress);
}

function shift(element, distance, duration, pseudoElement) {
    const animation = element.animate(
        [{ translate: `0 ${distance}px` }, { translate: 'none' }],
        { duration, easing, pseudoElement }
    );
    return { animation, distance };
}

function watchNav(nav, canMove) {
    let link = nav.querySelector(activeLinkSelector);
    let movement;
    const observer = new MutationObserver(changes => {
        if (!changes.some(change => change.type === 'childList' || change.target.matches('a.mud-nav-link'))) return;

        const next = nav.querySelector(activeLinkSelector);
        if (next === link) return;
        const previous = link;
        link = next;
        const offset = remainingTravel(movement);
        movement?.animation.cancel();
        if (!previous?.isConnected || !next || !canMove() || !previous.offsetHeight || !next.offsetHeight) return;

        const from = previous.getBoundingClientRect();
        const to = next.getBoundingClientRect();
        const distance = from.top + from.height / 2 - to.top - to.height / 2 + offset;
        if (Math.abs(distance) >= 1) movement = shift(next, distance, 240, '::before');
    });
    observer.observe(nav, { subtree: true, childList: true, attributes: true, attributeFilter: ['class'] });
    return {
        cancel: () => movement?.animation.cancel(),
        disconnect: () => observer.disconnect()
    };
}

export function enhanceMotionSurfaces(root) {
    if (!root.matches('.motion-surfaces')) return;
    if (scopes.has(root)) return scopes.get(root);

    const groups = new Map();
    const canMove = () => !reducedMotion.matches && root.classList.contains('motion-surfaces');

    function register(group) {
        if (groups.has(group)) return;
        const state = group.matches(navSelector)
            ? watchNav(group, canMove)
            : { positions: stackPositions(group), movements: new Map() };
        groups.set(group, state);
    }

    function cancelAnimations(state) {
        state.cancel?.();
        state.movements?.forEach(({ animation }) => animation.cancel());
        state.movements?.clear();
    }

    const observer = new MutationObserver(changes => {
        const updated = new Set();
        let removed = false;
        for (const { target, addedNodes, removedNodes } of changes) {
            if (groups.get(target)?.positions) updated.add(target);
            for (const node of addedNodes) {
                if (node.nodeType !== Node.ELEMENT_NODE || !root.contains(node)) continue;
                if (node.matches(groupsSelector)) register(node);
                if (node.childElementCount) node.querySelectorAll(groupsSelector).forEach(register);
            }
            removed ||= removedNodes.length > 0;
        }

        if (removed) {
            for (const [group, state] of groups) {
                if (root.contains(group)) continue;
                cancelAnimations(state);
                state.disconnect?.();
                groups.delete(group);
            }
        }

        for (const group of updated) {
            const state = groups.get(group);
            if (!state) continue;
            const next = stackPositions(group);
            const movements = new Map();
            if (canMove() && group.getClientRects().length > 0) {
                for (const [item, top] of next) {
                    const previous = state.positions.get(item);
                    if (previous == null || top === previous) continue;
                    const distance = previous - top + remainingTravel(state.movements.get(item));
                    if (Math.abs(distance) >= 1) {
                        movements.set(item, shift(item, Math.max(-96, Math.min(96, distance)), 190));
                    }
                }
            }
            state.movements.forEach(({ animation }, item) => {
                if (movements.has(item) || !next.has(item) || !canMove()) animation.cancel();
                else movements.set(item, state.movements.get(item));
            });
            state.movements = movements;
            state.positions = next;
        }
    });

    const stopMotion = () => groups.forEach(cancelAnimations);
    const disconnect = () => {
        observer.disconnect();
        stopMotion();
        groups.forEach(state => state.disconnect?.());
        reducedMotion.removeEventListener('change', stopMotion);
        scopes.delete(root);
    };

    if (root.matches(groupsSelector)) register(root);
    root.querySelectorAll(groupsSelector).forEach(register);
    observer.observe(root, { subtree: true, childList: true });
    reducedMotion.addEventListener('change', stopMotion);
    scopes.set(root, disconnect);
    return disconnect;
}

for (const root of document.querySelectorAll('.motion-surfaces')) {
    if (!root.parentElement?.closest('.motion-surfaces')) enhanceMotionSurfaces(root);
}
