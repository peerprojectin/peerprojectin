export function placeFloatingLink(link, obstacles, { fit = () => {}, above } = {}) {
    const pad = 10;
    const { clientWidth, clientHeight } = document.documentElement;
    const scroll = window.scrollY;
    document.body.style.removeProperty('--floating-clearance');
    fit();

    link.style.setProperty('--floating-tilt', `${Math.random() * 360 - 180}deg`);
    const { width, height } = link.getBoundingClientRect();
    const halfWidth = width / 2 + pad;
    const halfHeight = height / 2 + pad;
    const limit = above ? Math.min(clientHeight, above.getBoundingClientRect().top + scroll) : clientHeight;
    const occupied = [...document.querySelectorAll(obstacles)].map(element => {
        const { left, right, top, bottom } = element.getBoundingClientRect();
        return { left, right, top: top + scroll, bottom: bottom + scroll };
    });

    for (let attempt = 0; limit >= 2 * halfHeight && attempt < 100; attempt++) {
        const x = halfWidth + Math.random() * (clientWidth - 2 * halfWidth);
        const y = halfHeight + Math.random() * (limit - 2 * halfHeight);
        const overlaps = occupied.some(box => x + halfWidth > box.left && x - halfWidth < box.right
            && y + halfHeight > box.top && y - halfHeight < box.bottom);
        if (overlaps) continue;

        link.style.left = `${x}px`;
        link.style.top = `${y}px`;
        return;
    }

    document.body.style.setProperty('--floating-clearance', `${Math.ceil(2 * halfHeight)}px`);
    fit();
    link.style.left = '50%';
    link.style.top = `${halfHeight}px`;
}
