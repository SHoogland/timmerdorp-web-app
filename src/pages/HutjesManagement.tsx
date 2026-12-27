
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import Layout from '../layouts/layout';
import useBack from '../utils/useBack';
import apiCall from '../utils/apiCall';
import LoadingIcon from '../components/LoadingIcon';
import HutFront from '../components/HutFront';
import { BandBadge, HutBadge } from '../components/Badges';
import hutWijk from '../utils/hutWijk';
import generateGebeurtenisDescription from '../utils/generateGebeurtenisDescription';

interface Ticket {
	[key: string]: any;
}

interface SearchResult {
	ticket: Ticket;
	highlightedText: string;
	priority: number;
	sortKey: string;
}

function HutjesManagement() {
	const [searchParams] = useSearchParams();
	// Deep link from a ticket detail page: /hutjes?hutNr=212 pre-fills the
	// field, which the existing debounce effect then searches for.
	const [hutNummer, setHutNummer] = useState(searchParams.get('hutNr') || '');
	const [kidsInHut, setKidsInHut] = useState<Ticket[]>([]);
	const [loading, setLoading] = useState(false);
	const [hasSearchedForHut, setHasSearchedForHut] = useState(false);
	const [errorTitle, setErrorTitle] = useState('');
	const [errorHelpText, setErrorHelpText] = useState('');
	const [lastSearchedHut, setLastSearchedHut] = useState('');
	// Opening the sheet is a step in the history, so the phone's back button
	// closes it instead of leaving the page.
	const navigate = useNavigate();
	const location = useLocation();
	const addingChild = !!location.state?.addingChild;
	const closeModal = useBack();
	const [searchTerm, setSearchTerm] = useState('');
	const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
	const [searchLoading, setSearchLoading] = useState(false);
	const [addChildToHutIsLoading, setAddChildToHutIsLoading] = useState(false);
	const [hutHistory, setHutHistory] = useState<Parse.Object[]>([]);

	const hutTheme = (hutNr: string): string | undefined => {
		const wijk = hutWijk(hutNr);
		return wijk === 'onbekend' ? undefined : wijk;
	};

	const search = async () => {
		setKidsInHut([]);
		setErrorTitle('');
		setErrorHelpText('');
		if (hutNummer.length < 3) {
			return;
		}
		setLoading(true);

		try {
			const result = await apiCall('searchHut', { hutNr: hutNummer });
			setLoading(false);

			if (!result || result.response !== 'success') {
				setErrorTitle(result.errorTitle || result.response);
				setErrorHelpText(result.errorTitleMessage || result.response);
				return;
			}

			setHasSearchedForHut(true);
			setLastSearchedHut(hutNummer);
			setHutHistory(result.history);
			setKidsInHut(result.tickets.sort((a: Ticket, b: Ticket) => a.firstName.localeCompare(b.firstName)));
		} catch (e) {
			setLoading(false);
			setErrorTitle(String(e));
		}
	}

	useEffect(() => {
		if (hasSearchedForHut && hutNummer === lastSearchedHut) return;

		if (hutNummer.length < 3) {
			setKidsInHut([]);
			return;
		}
		setLoading(true);

		const timer = setTimeout(() => {
			search();
		}, 500);

		return () => clearTimeout(timer);
	}, [hutNummer]);

	const changeHutNummer = (e: React.ChangeEvent<HTMLInputElement>) => {
		const newhutNummer = e.target.value;
		setHutNummer(newhutNummer);
		setHasSearchedForHut(false);
		setLastSearchedHut('');
	};

	const removeKidFromHut = (kid: Ticket) => {
		if (confirm(`Weet je zeker dat je ${kid.firstName} ${kid.lastName} uit hut ${hutNummer} wilt verwijderen?`)) {
			setLoading(true);
			apiCall('setHutNr', { id: kid.id, hutNr: null, removeFromHut: true }).then((result) => {
				setLoading(false);
				if (!result || result.response !== 'success') {
					alert('daar ging iets goed mis... het kind is waarschijnlijk niet uit het hutje verwijderd')
				} else {
					setKidsInHut(kidsInHut.filter((k) => k.id !== kid.id));
				}
			});
		}
	};

	const performSearch = async () => {
		if (searchTerm.length < 2) {
			setSearchResults([]);
			return;
		}

		try {
			const result = await apiCall('search', { searchTerm: searchTerm });

			if (result.response === 'success' && result.tickets) {
				const results = result.tickets.map((ticket: Ticket) => {
					const fullName = `${ticket.firstName} ${ticket.lastName}`;
					const fullNameLower = fullName.toLowerCase();
					const searchLower = searchTerm.toLowerCase();
					let highlightedText = fullName;

					// Highlight matching text while preserving original capitalization
					if (fullNameLower.includes(searchLower)) {
						const index = fullNameLower.indexOf(searchLower);
						highlightedText = `${fullName.substring(0, index)}<mark>${fullName.substring(index, index + searchLower.length)}</mark>${fullName.substring(index + searchLower.length)}`;
					}

					return {
						ticket,
						highlightedText,
						// Priority: exact wristband match gets highest priority
						priority: ticket.wristband === searchTerm ? 0 : 1,
						// Sort key for alphabetical sorting
						sortKey: fullNameLower
					};
				});

				// Sort: wristband matches first, then alphabetically
				const sortedResults = results.sort((a: SearchResult, b: SearchResult) => {
					if (a.priority !== b.priority) {
						return a.priority - b.priority;
					}
					return a.sortKey.localeCompare(b.sortKey);
				});

				setSearchLoading(false);

				setSearchResults(sortedResults);
			} else {
				setSearchResults([]);
			}
		} catch (error) {
			setSearchResults([]);
		}
	};

	useEffect(() => {
		if (searchTerm.length < 2) {
			setSearchResults([]);
			setSearchLoading(false);
			return;
		}

		setSearchLoading(true);
		const timer = setTimeout(() => {
			performSearch();
		}, 300);

		return () => clearTimeout(timer);
	}, [searchTerm]);

	const addChildToHut = async (ticket: Ticket) => {
		setAddChildToHutIsLoading(true);
		try {
			const result = await apiCall('setHutNr', { id: ticket.id, hutNr: hutNummer });
			setAddChildToHutIsLoading(false);

			if (!result || result.response !== 'success') {
				alert('daar ging iets goed mis... het hutje is waarschijnlijk niet opgeslagen')
			} else {
				// Add to kids in hut without closing modal
				setKidsInHut([...kidsInHut, ticket]);
				// Clear search
				setSearchTerm('');
				setSearchResults([]);
				// Show success message
				alert(`${ticket.firstName} ${ticket.lastName} is toegevoegd aan hut ${hutNummer}`);
			}
		} catch (error) {
			setAddChildToHutIsLoading(false);
			alert('Er is een fout opgetreden bij het toevoegen van het kind');
		}
	};

	const openModal = () => {
		navigate(location.pathname + location.search, { state: { addingChild: true } });
		setSearchTerm('');
		setSearchResults([]);
	};

	// Kept after the number is cleared, so the paint comes off in its own colour.
	const hutPaint = hutTheme(hutNummer);
	const lastPaint = useRef(hutPaint);
	if (hutPaint) lastPaint.current = hutPaint;

	const hutIsOpen = hasSearchedForHut && !errorTitle;

	return (
		<Layout title='Hutjes beheren' theme={hutPaint}>
			<div className="hutjes-page">
				<div className={`hut-house${hutIsOpen ? ' is-open' : ''}${hutPaint ? ' is-painted' : ''}`}>
					{/* Bare wood, with the paint as a second layer over it. */}
					<HutFront />
					<HutFront isPaint paint={lastPaint.current} />
					<div className="hut-wall">
						<div className="hut-door">
							<input
								type="tel"
								inputMode="numeric"
								className="hut-input"
								aria-label="Hutnummer"
								maxLength={3}
								onChange={changeHutNummer}
								value={hutNummer}
								placeholder="000"
								autoFocus={!hutNummer}
							/>
						</div>

						{loading && <LoadingIcon shown={true} color={hutTheme(hutNummer) === 'yellow' ? undefined : 'white'} />}

						{!loading && !hutIsOpen && !errorTitle && (
							<p className="hut-hint">Vul een hutnummer in om te zien wie erin zit.</p>
						)}

						{errorTitle && (
							<div className="hut-error" role="alert">
								<b>{errorTitle}</b>
								<p>{errorHelpText}</p>
							</div>
						)}

						{hutIsOpen && !loading && (
							<>
								<h2 className="hut-count">
									{kidsInHut.length === 0 ? 'Deze hut is nog leeg' : `${kidsInHut.length} ${kidsInHut.length === 1 ? 'kind' : 'kinderen'}`}
								</h2>
								{kidsInHut.map((kid) => (
									<div key={kid.id} className="kid-item">
										<span className="kid-info">
											<span className="kid-name">{kid.firstName} {kid.lastName}</span>
											<BandBadge nr={kid.wristband} />
										</span>
										<button
											type="button"
											className="kid-remove"
											aria-label={`${kid.firstName} ${kid.lastName} uit hutje halen`}
											onClick={() => removeKidFromHut(kid)}
										>
											&times;
										</button>
									</div>
								))}
								<button onClick={() => openModal()} type="button" className="big add-child-btn">
									Kind toevoegen
								</button>
							</>
						)}
					</div>
				</div>

				{hutIsOpen && (
					<div className="hut-history">
						<h2 className="section-title">Geschiedenis</h2>
						{hutHistory.length === 0 ? (
							<div className="empty-state">
								<p>Er is nog niemand toegevoegd aan of verwijderd uit deze hut.</p>
							</div>
						) : (
							<div className="history-list">
								{hutHistory.map((historyItem, index) => (
									<div key={index} className="history-item">
										{generateGebeurtenisDescription(historyItem, true)}
									</div>
								))}
							</div>
						)}
					</div>
				)}

				{/* Add Child Modal */}
				{addingChild && hutIsOpen && (
					<div className="modal-overlay" onClick={closeModal}>
						<div className="modal-sheet" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
							<div className="modal-header">
								<h2>Toevoegen aan hutje {hutNummer}</h2>
								<button
									type="button"
									className="modal-close"
									aria-label="Sluiten"
									onClick={closeModal}
								>
									&times;
								</button>
							</div>

							<div className="modal-body">
								<label htmlFor="hutjeChildSearch">Naam of polsbandnummer</label>
								<input
									type="text"
									id="hutjeChildSearch"
									className={`child-search-input${searchTerm.length >= 2 ? ' is-active' : ''}`}
									value={searchTerm}
									onChange={(e) => setSearchTerm(e.target.value)}
									placeholder="Bijvoorbeeld Noor of 142"
									autoFocus
								/>
								<LoadingIcon shown={searchLoading} />

								{/* Search Results */}
								{searchResults.length > 0 && (
									<div className="result-section">
										<div className="result-list">
											{searchResults.map((result, index) => (
												<div key={index} className="result-item">
													<HutBadge nr={result.ticket.hutNr} />
													<div className="result-info">
														<span
															className="result-name"
															dangerouslySetInnerHTML={{ __html: result.highlightedText }}
														/>
														<BandBadge nr={result.ticket.wristband} />
													</div>
													<button
														type="button"
														className="btn-sm result-add"
														onClick={() => addChildToHut(result.ticket)}
														disabled={addChildToHutIsLoading}
													>
														{addChildToHutIsLoading ? (
															<LoadingIcon color="white" shown={true} />
														) : (
															'Toevoegen'
														)}
													</button>
												</div>
											))}
										</div>
									</div>
								)}

								{/* No Results */}
								{searchTerm.length >= 2 && !searchLoading && searchResults.length === 0 && (
									<div className="empty-state">
										<p>Geen resultaten gevonden voor "{searchTerm}"</p>
									</div>
								)}
							</div>
						</div>
					</div>
				)}
			</div>
		</Layout>
	);
}

export default HutjesManagement;
