import { useState } from 'react';
import Layout from '../layouts/layout';
import AuthSign from '../components/AuthSign';
import apiCall from '../utils/apiCall';
import LoadingIcon from '../components/LoadingIcon';

function ForgotPassword() {
	const [email, setEmail] = useState('')
	const [loading, setLoading] = useState(false)
	const [hasRequested, setHasRequested] = useState(false)

	const forgotPassword = async () => {
		setLoading(true);
		const response = await apiCall('forgotPassword', {
			email,
			domain: 'https://app.timmerdorp.com'
		}, true)
		setLoading(false);
		if (response == 'success') {
			setHasRequested(true);
		} else if (response.error && response.error == "no user found") {
			alert("Gebruiker niet gevonden.")
		} else {
			alert('Er is iets misgegaan. Probeer het later opnieuw. ' + JSON.stringify(response));
		}
	}


	return (
		<Layout noHeader={true} backgroundColor='blue'>
			<div className="auth-page">
				<div className="auth-head">
					<AuthSign />
					<h1 className="auth-title">Wachtwoord Vergeten</h1>
				</div>

				{!hasRequested &&
					<>
						<p className="auth-copy">Voer je e-mailadres in en we sturen je een e-mail met instructies om je wachtwoord te resetten.</p>
						<div className="form">
							<input
								name="email"
								value={email}
								onChange={(e) => setEmail(e.target.value)}
								onKeyUp={(e) => e.key == 'Enter' ? forgotPassword() : null}
								type="email"
								placeholder="E-mailadres"
							/>
							<button className='big' onClick={() => forgotPassword()}>Nieuw wachtwoord opvragen</button>

							<LoadingIcon color="white" shown={loading}/>
						</div>
					</>
				}

				{hasRequested && <p className="auth-copy">Nieuw wachtwoord opgevraagd! Controleer je inbox en spam-map voor instructies om je nieuwe wachtwoord in te stellen.</p>}
			</div>
		</Layout>
	);
}

export default ForgotPassword;
