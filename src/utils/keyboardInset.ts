/**
 * iOS lays the keyboard over the page without resizing it, which hides
 * anything stuck to the bottom. This publishes the covered height as --kb and
 * marks the document while the keyboard is open. Android needs neither: there
 * the page itself resizes (interactive-widget in index.html).
 */
const trackKeyboard = () => {
	const viewport = window.visualViewport;
	if (!viewport) return;

	const update = () => {
		// While pinch-zoomed the visual viewport is small for another reason.
		const covered = viewport.scale > 1.05 ? 0 : window.innerHeight - viewport.height - viewport.offsetTop;
		const root = document.documentElement;
		root.style.setProperty('--kb', `${Math.max(0, Math.round(covered))}px`);
		root.classList.toggle('keyboard-open', viewport.scale <= 1.05 && window.innerHeight - viewport.height > 120);
	};
	viewport.addEventListener('resize', update);
	viewport.addEventListener('scroll', update);
	update();
};

export default trackKeyboard;
