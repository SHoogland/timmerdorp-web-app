const permittedPages = ['/login', '/registreren', '/wachtwoord-vergeten', '/new-password'];

const redirectToLogin = () =>
	// With or without a slash at the end, since links in emails may have one.
	!permittedPages.includes(window.location.pathname.replace(/\/$/, '')) ?
		window.location.replace("/login?redirect-to=" + window.location.pathname) : null;

export default redirectToLogin;