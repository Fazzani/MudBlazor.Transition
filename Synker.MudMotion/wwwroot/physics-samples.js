const dragStates = new WeakMap();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}

function hasMotion(element) {
    return element.dataset.effects === 'true' && !reducedMotion.matches;
}

function getDragState(tile) {
    if (!dragStates.has(tile)) {
        dragStates.set(tile, {
            tile,
            stage: tile.closest('[data-physics-drag]'),
            board: tile.parentElement,
            pointer: null,
            frame: 0,
            x: 0,
            y: 0,
            vx: 0,
            vy: 0,
            suppressClick: false
        });
    }
    return dragStates.get(tile);
}

function paintDrag(state) {
    state.tile.setAttribute('data-moving', '');
    state.tile.style.setProperty('--physics-x', `${state.x}px`);
    state.tile.style.setProperty('--physics-y', `${state.y}px`);
    state.tile.style.setProperty('--physics-angle', `${hasMotion(state.stage) ? clamp(state.vx * 0.014, -9, 9) : 0}deg`);
}

function resolveDrag(state) {
    state.tile.removeAttribute('data-moving');
    state.tile.style.removeProperty('--physics-x');
    state.tile.style.removeProperty('--physics-y');
    state.tile.style.removeProperty('--physics-angle');
    state.vx = 0;
    state.vy = 0;
    state.frame = 0;
}

function settleDrag(state, placed) {
    cancelAnimationFrame(state.frame);
    paintDrag(state);
    state.stage.dataset.placed = String(placed);
    state.stage.removeAttribute('data-hover-target');
    state.stage.querySelector('[data-physics-status]').textContent = placed
        ? state.stage.dataset.physicsPlacedStatus
        : state.stage.dataset.physicsStartStatus;

    if (!hasMotion(state.stage)) {
        resolveDrag(state);
        return;
    }

    let previous = performance.now();
    function step(now) {
        if (!state.tile.isConnected || !hasMotion(state.stage)) {
            resolveDrag(state);
            return;
        }

        const dt = clamp((now - previous) / 1000, 0, 0.032);
        const target = placed ? state.board.clientWidth / 2 : 0;
        previous = now;

        // Dampen the measured release velocity while pulling the image toward its slot.
        state.vx += ((target - state.x) * 295 - state.vx * 22) * dt;
        state.vy += (-state.y * 295 - state.vy * 22) * dt;
        state.x += state.vx * dt;
        state.y += state.vy * dt;

        if (Math.hypot(target - state.x, state.y) < 0.5 && Math.hypot(state.vx, state.vy) < 7) {
            resolveDrag(state);
            return;
        }

        paintDrag(state);
        state.frame = requestAnimationFrame(step);
    }

    state.frame = requestAnimationFrame(step);
}

function startDrag(event, tile) {
    if (event.button !== 0 || !event.isPrimary) return;
    const state = getDragState(tile);
    state.suppressClick = false;
    cancelAnimationFrame(state.frame);
    if (!tile.hasAttribute('data-moving')) {
        state.x = state.stage.dataset.placed === 'true' ? state.board.clientWidth / 2 : 0;
        state.y = 0;
    }
    state.vx = 0;
    state.vy = 0;
    state.pointer = {
        id: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        lastTime: event.timeStamp,
        x: state.x,
        y: state.y,
        moved: false
    };
    paintDrag(state);
    tile.setPointerCapture(event.pointerId);
}

function moveDrag(event, state) {
    const pointer = state.pointer;
    const dx = event.clientX - pointer.startX;
    const dy = event.clientY - pointer.startY;
    if (!pointer.moved && Math.hypot(dx, dy) < 4) return;

    pointer.moved = true;
    state.stage.setAttribute('data-dragging', '');
    const width = state.board.clientWidth;
    const x = clamp(pointer.x + dx, 0, width / 2);
    const y = clamp(pointer.y + dy, -25, 25);
    const elapsed = clamp(event.timeStamp - pointer.lastTime, 8, 80);
    state.vx = 0.5 * state.vx + 0.5 * (x - state.x) * 1000 / elapsed;
    state.vy = 0.5 * state.vy + 0.5 * (y - state.y) * 1000 / elapsed;
    state.x = x;
    state.y = y;
    pointer.lastTime = event.timeStamp;
    state.stage.toggleAttribute('data-hover-target', x > width * 0.25);
    paintDrag(state);
}

function endDrag(event, state) {
    const pointer = state.pointer;
    state.pointer = null;
    state.stage.removeAttribute('data-dragging');
    state.suppressClick = pointer.moved;
    if (event.type !== 'pointerup' || event.timeStamp - pointer.lastTime > 80) {
        state.vx = 0;
        state.vy = 0;
    }
    const placed = event.type === 'pointerup' && pointer.moved
        ? state.x + clamp(state.vx * 0.06, -30, 30) > state.board.clientWidth * 0.25
        : state.stage.dataset.placed === 'true';
    settleDrag(state, placed);
}

function paintTilt(wrapper, x, y) {
    const card = wrapper.querySelector('[data-physics-tilt-card]');
    wrapper.dataset.tilting = 'true';
    const rotation = Number(wrapper.dataset.tiltAngle ?? 13) * 2;
    card.style.setProperty('--physics-rotate-x', `${(0.5 - y) * rotation}deg`);
    card.style.setProperty('--physics-rotate-y', `${(x - 0.5) * rotation}deg`);
    card.style.setProperty('--physics-light-x', `${x * 100}%`);
    card.style.setProperty('--physics-light-y', `${y * 100}%`);
}

function pointTilt(event, wrapper) {
    const bounds = wrapper.getBoundingClientRect();
    paintTilt(wrapper, clamp((event.clientX - bounds.left) / bounds.width, 0, 1),
        clamp((event.clientY - bounds.top) / bounds.height, 0, 1));
}

function resetTilt(wrapper) {
    wrapper.removeAttribute('data-tilting');
    const card = wrapper.querySelector('[data-physics-tilt-card]');
    card.style.removeProperty('--physics-rotate-x');
    card.style.removeProperty('--physics-rotate-y');
    card.style.removeProperty('--physics-light-x');
    card.style.removeProperty('--physics-light-y');
}

function dragForPointer(event) {
    const state = dragStates.get(event.target.closest('[data-physics-tile]'));
    return state?.pointer?.id === event.pointerId ? state : null;
}

document.addEventListener('pointerdown', event => {
    const tile = event.target.closest('[data-physics-tile]');
    if (tile) startDrag(event, tile);

    const wrapper = event.target.closest('[data-physics-tilt]');
    if (wrapper) pointTilt(event, wrapper);
});

document.addEventListener('pointermove', event => {
    const state = dragForPointer(event);
    if (state) moveDrag(event, state);

    const wrapper = event.target.closest('[data-physics-tilt]');
    if (wrapper) pointTilt(event, wrapper);
});

for (const eventName of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    document.addEventListener(eventName, event => {
        const state = dragForPointer(event);
        if (state) endDrag(event, state);

        const wrapper = event.target.closest('[data-physics-tilt]');
        if (wrapper && event.pointerType !== 'mouse') resetTilt(wrapper);
    });
}

document.addEventListener('click', event => {
    const tile = event.target.closest('[data-physics-tile]');
    if (!tile) return;
    const state = getDragState(tile);
    if (state.suppressClick && event.detail > 0) {
        state.suppressClick = false;
        return;
    }
    const placed = state.stage.dataset.placed === 'true';
    if (!tile.hasAttribute('data-moving')) {
        state.x = placed ? state.board.clientWidth / 2 : 0;
        state.y = 0;
    }
    settleDrag(state, !placed);
}, true);

document.addEventListener('pointerout', event => {
    const wrapper = event.target.closest('[data-physics-tilt]');
    if (wrapper && !wrapper.contains(event.relatedTarget)) resetTilt(wrapper);
});

document.addEventListener('focusout', event => {
    const wrapper = event.target.closest('[data-physics-tilt]');
    if (wrapper && !wrapper.contains(event.relatedTarget)) resetTilt(wrapper);
});

const arrowPositions = {
    ArrowLeft: [0, 0.5],
    ArrowRight: [1, 0.5],
    ArrowUp: [0.5, 0],
    ArrowDown: [0.5, 1]
};

document.addEventListener('keydown', event => {
    const wrapper = event.target.closest('[data-physics-tilt]');
    if (wrapper !== event.target) return;
    if (event.key === 'Escape') resetTilt(wrapper);
    if (!Object.hasOwn(arrowPositions, event.key)) return;
    event.preventDefault();
    paintTilt(wrapper, ...arrowPositions[event.key]);
});