import logo from '../assets/logo.png';

/** The Timmerdorp face looking over its own sign, on top of the pages without an app bar. */
const AuthSign = ({ isHeading }: { isHeading?: boolean }) => {
	const Name = isHeading ? 'h1' : 'div';

	return (
		<div className="auth-sign">
			<img src={logo} alt="" />
			<Name className="auth-sign-name">Timmerdorp</Name>
		</div>
	);
};

export default AuthSign;
