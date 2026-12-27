import { useEffect, useState } from 'react';
import BottomBar from '../components/BottomBar';
import Icon from '../components/Icon';
import { useNavigate } from 'react-router-dom';
import apiCall from '../utils/apiCall';
import logOut from '../utils/logOut';
import getCurrentWijk from '../utils/getCurrentWijk';
import Gable from '../components/Gable';
import WijkPicker from '../components/WijkPicker';
import '../scss/Home.scss';

interface WeatherData {
	temp: number;
	msg: string;
	icon: string;
}

interface PageItem {
	title: string;
	component: string;
	icon: string;
	small?: boolean;
}

const WIJK_LABELS: Record<string, string> = {
	blue: 'Blauw',
	red: 'Rood',
	green: 'Groen',
	yellow: 'Geel',
	white: 'Wit / EHBO',
	fuchsia: 'Fuchsia',
};


function Home() {
	const [weather, setWeather] = useState<WeatherData | null>(null);
	const [childrenCount, setChildrenCount] = useState(0);
	const [birthdays, setBirthdays] = useState(0);
	const [wijkCount, setWijkCount] = useState(0);
	const [showWijkChoice, setShowWijkChoice] = useState(false);
	const [currentWijkChoice, setCurrentWijkChoice] = useState('');
	const [finishedWijkChoice, setFinishedWijkChoice] = useState(false);
	const navigate = useNavigate();
	// The hut builds itself on the first visit of a session, not every time
	// someone returns to the menu.
	const [isBuilding] = useState(() => !sessionStorage.getItem('hutBuilt'));
	useEffect(() => sessionStorage.setItem('hutBuilt', '1'), []);

	const currentYear = new Date().getFullYear();
	const [wijk, setWijk] = useState(getCurrentWijk());

	// Update wijkkleur als localStorage wijzigt (bijvoorbeeld na wijkkeuze)
	useEffect(() => {
		const onStorage = () => {
			setWijk(getCurrentWijk());
		};
		window.addEventListener('storage', onStorage);
		return () => window.removeEventListener('storage', onStorage);
	}, []);

	// Home renders without <Layout>, so it owns its own theme class.
	useEffect(() => {
		const themeClass = `theme-${wijk}`;
		document.body.classList.add(themeClass);
		return () => document.body.classList.remove(themeClass);
	}, [wijk]);

	const pages: PageItem[] = [
		{ title: 'Zoek kinderen', component: 'search', icon: 'search' },
		{ title: 'Aanwezigheid', component: 'presence', icon: 'how_to_reg' },
		{ title: 'Scan ticket', component: 'scan-ticket', icon: 'qr_code_scanner' },
		{ title: 'Beheer hutjes', component: 'connect-child-to-cabin', icon: 'person_add_alt' },
		{ title: 'Statistieken', component: 'stats', icon: 'insert_chart', small: true },
		{ title: 'Verjaardagen', component: 'birthdays', icon: 'cake', small: true },
		{ title: 'Instellingen', component: 'settings', icon: 'settings', small: true },
		{ title: 'Log uit', component: 'login', icon: 'logout', small: true },
	];

	useEffect(() => {
		let wantsAdmin = false;
		if (!localStorage.getItem('isAdmin')) {
			wantsAdmin = true;
		}

		apiCall('checkIfLoggedIn', { wantsToBecomeAdmin: wantsAdmin }).then((response) => {
			if (!response.result) {
				logOut().then(() => {
					navigate('/login');
				});
			}
			if (!response.admin) {
				localStorage.setItem('isAdmin', 'false');
				navigate('/is-geen-beheerder');
			}

			if (!response.wijk) {
				setShowWijkChoice(true);
			}
		}).catch((error) => {
			if (error.message == 'Invalid session token') {
				logOut().then(() => {
					navigate('/login');
				});
			}
		});

		loadWeatherData();
		loadWijkStats();
	}, []);

	const loadWeatherData = async () => {
		try {
			const response = await fetch("https://api.openweathermap.org/data/2.5/forecast?q=Heiloo,NL&APPID=e98a229cdc17ffdc226168c33aefa0c1");
			if (!response.ok) {
				throw new Error(`Weather API error: ${response.status}`);
			}
			const data = await response.json();
			processWeatherData(data);
		} catch (error) {
			console.error('Error loading weather:', error);
			setWeather({
				temp: 20,
				msg: "Weer niet beschikbaar",
				icon: "wb_sunny"
			});
		}
	};

	const processWeatherData = (data: any) => {
		let weatherMessage = "Geen regen";
		let totalRain = 0;
		let skipped = 0;
		let weatherIcon = "wb_sunny";

		if (!data.list || !Array.isArray(data.list) || data.list.length === 0) {
			console.error('Invalid weather data structure');
			setWeather({
				temp: 20,
				msg: "Weer niet beschikbaar",
				icon: "wb_sunny"
			});
			return;
		}

		for (let i = 0; i < Math.min(2 + skipped, data.list.length); i++) {
			let w = data.list[i];
			if (!w || !w.dt) continue;

			let td = 1000 * w.dt - +new Date();
			if (td < 30 * 60 * 1000) {
				skipped++;
				continue;
			}
			if (!w.rain) continue;
			totalRain += w.rain["3h"] || w.rain[Object.keys(w.rain)[0]] || 0;
		}

		let rainPerHour = totalRain / 6;
		if (rainPerHour > 0) {
			if (rainPerHour > .5) {
				weatherMessage = "Veel regen!";
			} else {
				weatherMessage = "Lichte buien";
			}
			weatherIcon = "water_drop";
		}

		const temperature = Math.round(data.list[0].main.temp - 273.15);

		setWeather({
			temp: temperature,
			msg: weatherMessage,
			icon: weatherIcon
		});
	};

	const loadWijkStats = async () => {
		try {
			const result = await apiCall('wijkStats');

			if (result && result.response === 'success') {
				let dag = ['di', 'wo', 'do', 'vr'][new Date().getDay() - 2];

				// wijkStats only buckets the four hut-backed wijken; white/EHBO and
				// fuchsia are badge-only wijken with no hut range, so fall back.
				const currentWijk = (wijk === 'white' || wijk === 'fuchsia') ? 'blue' : wijk;
				setWijkCount(result.quarters?.[currentWijk]?.['aanwezig_' + dag] || 0);
				setChildrenCount(result['aanwezig_' + dag] || 0);
				setBirthdays((result.birthdays?.[dag] || {}).count || 0);
			}
		} catch (error) {
			console.error('Error loading wijk stats:', error);
			setWijkCount(0);
			setChildrenCount(0);
			setBirthdays(0);
		}
	};

	const openPage = (page: PageItem) => {
		if (page.component === 'login') {
			// Sits right next to Instellingen, so an accidental tap is likely.
			if (!confirm('Wil je uitloggen?')) return;
			logOut().then(() => {
				navigate('/login');
			});
			return;
		}

		const routeMap: { [key: string]: string } = {
			'search': 'zoek',
			'presence': 'aanwezigheid',
			'scan-ticket': 'scan',
			'connect-child-to-cabin': 'hutjes',
			'stats': 'statistieken',
			'birthdays': 'verjaardagen',
			'map': 'kaart',
			'files': 'fotos',
			'settings': 'instellingen'
		};

		const route = routeMap[page.component];
		if (route) {
			navigate(route);
		}
	};

	const saveWijkChoice = async (choice: string) => {
		setCurrentWijkChoice(choice);
		try {
			await apiCall('setAdminWijk', { wijk: choice });
			localStorage.setItem('wijk', choice);
			localStorage.setItem('wijkName', choice);

			window.dispatchEvent(new CustomEvent('wijkChanged', { detail: { wijk: choice } }));

			setWijk(choice);
			setFinishedWijkChoice(true);
			setTimeout(() => {
				setShowWijkChoice(false);
			}, 400);
		} catch (error) {
			console.error('Error saving wijk choice:', error);
		}
	};

	const mainButtons = pages.filter(p => !p.small);
	const menuButtons = pages.filter(p => p.small);
	const bottomBarButtons = menuButtons.map(page => ({
		icon: page.icon,
		label: page.title,
		count: page.component === 'birthdays' ? birthdays : 0,
		onClick: () => openPage(page)
	}));

	return (
		<div className={`home theme-${wijk}${isBuilding ? ' is-building' : ''}`}>
			<main className="home-hut">
				<button
					type="button"
					className="home-sky is-left"
					onClick={() => window.open('https://buienradar.nl/weer/heiloo/nl/2754516', '_blank')}
				>
					<span className="home-sky-lead">
						<Icon name={weather?.icon || 'partly-sunny'} />
						{weather ? `${weather.temp}°` : '–'}
					</span>
					<span className="home-sky-sub">{weather?.msg || 'Weer laden…'}</span>
				</button>

				<button type="button" className="home-sky is-right" onClick={() => navigate('statistieken')}>
					<span className="home-sky-lead">{childrenCount}</span>
					<span className="home-sky-sub">{childrenCount === 1 ? 'kind' : 'kinderen'} vandaag</span>
				</button>

				<div className="home-roof">
					<Gable sign={`Timmerdorp ${currentYear}`} />
				</div>

				<div className="home-wall">
					{mainButtons.map((page) => (
						<button type="button" key={page.component} onClick={() => openPage(page)} className="home-plank">
							<Icon name={page.icon} />
							<span className="home-plank-label">{page.title}</span>
							{page.component === 'presence' && wijkCount > 0 && (
								<span className="home-plank-note">{wijkCount} in {(WIJK_LABELS[wijk === 'white' || wijk === 'fuchsia' ? 'blue' : wijk] || 'Blauw').toLowerCase()}</span>
							)}
						</button>
					))}
				</div>
			</main>

			<BottomBar buttons={bottomBarButtons} />

			{showWijkChoice && (
				<div className={`wijk-choice${finishedWijkChoice ? ' fadedOut' : ''}`}>
					<h1>Bij welke wijk zit je?</h1>
					<p className="wijk-choice-sub">Je kunt dit later wijzigen bij Instellingen.</p>

					{/* Picking a wijk IS the action, so there is no separate save
					    step: the tap commits and the overlay closes. */}
					<WijkPicker value={currentWijkChoice} onSelect={saveWijkChoice} />
				</div>
			)}
		</div>
	);
}

export default Home;
