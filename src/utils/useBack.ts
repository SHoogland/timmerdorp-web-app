import { useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

// Shared by all pages: the second tap of a double tap can land on the next page.
let lastBack = -Infinity;

/**
 * Goes back to the page you came from, exactly like the phone's own back
 * button. Only when there is none in the app (opened from a link, or after
 * logging in) does it go to the page this one belongs under.
 */
const useBack = (parent = '/') => {
	const navigate = useNavigate();

	return useCallback(() => {
		// A quick double tap must not go back two pages.
		const now = performance.now();
		if (now - lastBack < 300) return;
		lastBack = now;

		// React Router numbers the pages visited within the app in idx.
		if (window.history.state?.idx > 0) navigate(-1);
		else navigate(parent, { replace: true });
	}, [navigate, parent]);
};

export default useBack;
