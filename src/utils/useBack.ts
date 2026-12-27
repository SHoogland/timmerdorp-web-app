import { useCallback, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

/**
 * Goes back to the page you came from, exactly like the phone's own back
 * button. Only when there is none in the app (opened from a link, or after
 * logging in) does it go to the page this one belongs under.
 */
const useBack = (parent = '/') => {
	const navigate = useNavigate();
	const { key } = useLocation();
	const leftKey = useRef<string | null>(null);

	return useCallback(() => {
		// A quick double tap must not go back two pages.
		if (leftKey.current === key) return;
		leftKey.current = key;

		// React Router numbers the pages visited within the app in idx.
		if (window.history.state?.idx > 0) navigate(-1);
		else navigate(parent, { replace: true });
	}, [key, navigate, parent]);
};

export default useBack;
