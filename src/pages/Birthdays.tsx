import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import apiCall from '../utils/apiCall';
import { FaChevronRight, FaShareAlt } from 'react-icons/fa';
import { HutBadge } from '../components/Badges';
import hutWijk from '../utils/hutWijk';
import Layout from '../layouts/layout';
import '../scss/Birthdays.scss';

const Birthdays: React.FC = () => {
	const [loading, setLoading] = useState<boolean>(true);
	const [error, setError] = useState<boolean>(false);
	const [data, setData] = useState<any>(null);
	const [days] = useState<string[]>(['di', 'wo', 'do', 'vr']);
	const [dates] = useState<string[]>(['Dinsdag 11 augustus', 'Woensdag 12 augustus', 'Donderdag 13 augustus', 'Vrijdag 14 augustus']);
	// Read straight from storage on the first render: resolving this in the
	// effect would paint one frame in the wrong wijk colour.
	const [currentWijk] = useState<string>(() => localStorage.getItem('wijkName') || 'blue');
	const navigate = useNavigate();

	useEffect(() => {
		const fetchData = async () => {
			try {
				const result = await apiCall('wijkStats');
				if (result && result.response === 'success') {
					setData(result.birthdays);
				} else {
					if (result.response === 'unauthorized') {
						// one of two reasons: either the user is not logged in, or the user is not an admin
						// at /is-geen-beheerder both cases are handled
						navigate('/is-geen-beheerder', { replace: true });
						return;
					}
					setError(true);
				}
			} catch (err) {
				setError(true);
			} finally {
				setLoading(false);
			}
		};

		fetchData();
	}, []);

	const shareDate = (d: string) => {
		const bdays = data[d].kids;
		const getWijk = (hutNr: string) => ['geel', 'rood', 'blauw', 'groen', 'onbekend'][parseInt(hutNr[0] || '4')];
		const getBdayMsg = (bday: any) => `${bday.name} ${bday.hutNr ? 'uit hutje ' + bday.hutNr + ' (wijk ' + getWijk(bday.hutNr) + ')' : '(onbekend hutje/wijk)'} wordt ${bday.newAge}!`;
		const msg = `Vandaag ${bdays.length > 1 ? 'zijn' : 'is'} er op Timmerdorp ${bdays.length} verjaardag${bdays.length > 1 ? 'en!\n -' : '!'} ${bdays.map(getBdayMsg).join('\n - ')}`;

		if (navigator.share) {
			navigator.share({
				title: 'Verjaardagen op Timmerdorp',
				text: msg,
				url: window.location.href
			});
		} else {
			alert(msg);
		}
	};

	const zoekKind = (kind: any) => {
		navigate(`/zoek?q=${kind.name}`);
	};

	return (
		<Layout title="Verjaardagen">
			<div className={`birthdays-page wijk-${currentWijk}`}>
				{error && (
					<div className="empty-state">
						<p>De verjaardagen konden niet worden geladen. Controleer je internetverbinding en open de pagina opnieuw.</p>
					</div>
				)}

				{/* The four days are fixed, so their headings paint immediately and
				    only the lists wait on the API. */}
				{!error && days.map((d, i) => {
					const day = loading ? null : data?.[d];

					return (
						<section key={d} id={d} className="section birthday-day">
							<div className="day-header">
								<h2 className="section-title">{dates[i]}</h2>
								{day && <span className="day-count nums">{day.count}</span>}
								{day && day.kids.length > 0 && (
									<button
										type="button"
										className="fab day-share"
										title="Deel verjaardagen"
										aria-label={`Deel de verjaardagen van ${dates[i]}`}
										onClick={() => shareDate(d)}
									>
										<FaShareAlt />
									</button>
								)}
							</div>

							{!day ? (
								<div className="birthday-list" aria-hidden="true">
									<div className="birthday-card is-skeleton" />
									<div className="birthday-card is-skeleton" />
								</div>
							) : day.kids.length === 0 ? (
								<div className="empty-state">
									<p>Niemand jarig</p>
								</div>
							) : (
								<div className="birthday-list">
									{day.kids.map((bday: any, idx: number) => (
										<button
											type="button"
											key={idx}
											className={`birthday-card hut-${hutWijk(bday.hutNr)}`}
											onClick={() => zoekKind(bday)}
										>
											<HutBadge nr={bday.hutNr} />
											<span className="birthday-name">{bday.name}</span>
											<span className="birthday-age">
												<span className="birthday-age-label">wordt</span>
												{bday.newAge}
											</span>
											<FaChevronRight className="card-chevron" aria-hidden="true" />
										</button>
									))}
								</div>
							)}
						</section>
					);
				})}
			</div>
		</Layout>
	);
};

export default Birthdays;
