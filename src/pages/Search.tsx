import Layout from '../layouts/layout.tsx';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useState, useEffect } from 'react';
import apiCall from '../utils/apiCall.ts';
import '../scss/Search.scss';
import LoadingIcon from '../components/LoadingIcon.tsx';
import Icon from '../components/Icon.tsx';
import { FaChevronRight } from 'react-icons/fa';
import { HutBadge, BandBadge } from '../components/Badges.tsx';
import hutWijk from '../utils/hutWijk.ts';

interface Ticket {
	[key: string]: any;
}

function SearchPage() {
	const [searchTerm, setSearchTerm] = useState("");
	const [hasSearched, setHasSearched] = useState(false);
	const [searchResults, setSearchResults] = useState<Ticket[]>([]);
	const [lastSearchedTerm, setLastSearchedTerm] = useState('');
	const [loading, setLoading] = useState(false);
	const [errorTitle, setErrorTitle] = useState('');
	const [errorHelpText, setErrorHelpText] = useState('');
		const [searchParams, setSearchParams] = useSearchParams();

	const navigate = useNavigate();

	const search = async () => {
		setSearchResults([]);
		setErrorTitle('');
		setErrorHelpText('');
		if (searchTerm.length < 3) {
			return;
		}
		setLoading(true);

		try {
			const result = await apiCall('search', { searchTerm });
			setLoading(false);

			if (!result || result.response !== 'success') {
				if (result.response === 'unauthorized') {
					// one of two reasons: either the user is not logged in, or the user is not an admin
					// at /is-geen-beheerder both cases are handled
					navigate('/is-geen-beheerder', { replace: true });
					return;
				}
				setErrorTitle(result.errorTitle || result.response);
				setErrorHelpText(result.errorTitleMessage || result.response);
				return;
			}

			setHasSearched(true);
			setLastSearchedTerm(searchTerm);

			const rankResult = (item: Ticket) => {
				if (item.wristband === searchTerm) return -1;
				if (item.firstName.toLowerCase().startsWith(searchTerm.toLowerCase())) return 1;
				if (item.lastName.toLowerCase().startsWith(searchTerm.toLowerCase())) return 2;
				if (item.firstName.toLowerCase().includes(searchTerm.toLowerCase())) return 3;
				if (item.lastName.toLowerCase().includes(searchTerm.toLowerCase())) return 4;
				return 5;
			};

			setSearchResults(result.tickets.sort((a: Ticket, b: Ticket) => rankResult(a) - rankResult(b)));
		} catch (e) {
			setLoading(false);
			setErrorTitle(String(e));
		}
	}

	const changeSearchTerm = (e: React.ChangeEvent<HTMLInputElement>) => {
		const newSearchTerm = e.target.value;
		setSearchTerm(newSearchTerm);
		setHasSearched(false);
		setLastSearchedTerm('');

		// Update URL query parameters without adding to history (use replace)
		if (newSearchTerm.length >= 3) {
			setSearchParams({ q: newSearchTerm }, { replace: true });
		} else {
			setSearchParams({}, { replace: true });
		}
	};

	useEffect(() => {
		if (hasSearched && searchTerm === lastSearchedTerm) return;

		if (searchTerm.length < 3) {
			setSearchResults([]);
			return;
		}

		const timer = setTimeout(() => {
			search();
		}, 500);

		return () => clearTimeout(timer);
	}, [searchTerm]);

	useEffect(() => {
		const queryParam = searchParams.get('q');
		if (queryParam) {
			setSearchTerm(queryParam);
			if (!hasSearched && !loading) {
				search();
			}
		}
	}, []);


	return (
		<>
			<Layout title="Zoek kinderen">
				<div className="search-page">
					<div className="search-bar">
						<div className="search-field">
							<Icon name="search" className="search-field-icon" />
							<input
								type="search"
								inputMode="search"
								enterKeyHint="search"
								autoFocus
								autoComplete="off"
								autoCorrect="off"
								spellCheck={false}
								title="Zoekterm"
								aria-label="Zoek kinderen op naam, polsband of hutje"
								onChange={changeSearchTerm}
								value={searchTerm}
								placeholder="Naam, polsband of hutje"
							/>
						</div>
					</div>

					<LoadingIcon shown={loading} />

					{searchResults.length > 0 && (
						<div id="results" className="section">
							<h2 className="section-title">{searchResults.length} {searchResults.length === 1 ? 'kind' : 'kinderen'} gevonden</h2>
							<p className="result-hint">Tik op een kind voor alle gegevens.</p>
							<div className="result-list">
								{searchResults.map((child) => (
									<button
										type="button"
										key={child.id}
										onClick={() => navigate('/bekijk-ticket?ticket-id=' + child.id + '&q=' + searchTerm)}
										className={`result-card hut-${hutWijk(child.hutNr)}`}
									>
										<HutBadge nr={child.hutNr} />
										<span className="result-main">
											<span className="result-name">
												{child.firstName} {child.lastName}
											</span>
											<BandBadge nr={child.wristband} />
										</span>
										<FaChevronRight className="card-chevron" aria-hidden="true" />
									</button>
								))}
							</div>
						</div>
					)}

					{searchResults.length === 0 && !loading && !errorTitle && !hasSearched && (
						<div className="empty-state">
							<p>Typ minstens drie letters van een naam, of een polsband- of hutnummer.</p>
						</div>
					)}

					{searchResults.length === 0 && hasSearched && !errorTitle && (
						<div className="empty-state">
							<p>Niemand gevonden voor "{searchTerm}". Controleer de spelling, of zoek op polsband- of hutnummer.</p>
						</div>
					)}

					{errorTitle && (
						<div className="search-error" role="alert">
							<b>{errorTitle}</b>
							<br />
							{errorHelpText}
						</div>
					)}
				</div>
			</Layout>
		</>
	);
}

export default SearchPage;
