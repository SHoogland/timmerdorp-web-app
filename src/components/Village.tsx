import { useState } from 'react';

const DAYS = [
	{ key: 'di', label: 'Di' },
	{ key: 'wo', label: 'Wo' },
	{ key: 'do', label: 'Do' },
	{ key: 'vr', label: 'Vr' },
];
const NAMES: Record<string, string> = { yellow: 'Geel', red: 'Rood', blue: 'Blauw', green: 'Groen' };
const HOUSE = 'M50 4 98 42V112H2V42Z';

interface VillageProps {
	quarters?: Record<string, Record<string, number>>;
}

/** One house per wijk, filled with paint up to the share of its children who are present. */
const Village = ({ quarters }: VillageProps) => {
	const [day, setDay] = useState(() => DAYS[new Date().getDay() - 2]?.key || 'di');

	return (
		<div className="village">
			<div className="village-days" role="group" aria-label="Dag">
				{DAYS.map((d) => (
					<button key={d.key} type="button" aria-pressed={day === d.key} onClick={() => setDay(d.key)}>{d.label}</button>
				))}
			</div>
			<div className="village-houses">
				{Object.keys(NAMES).map((wijk) => {
					const total = quarters?.[wijk]?.count || 0;
					const present = quarters?.[wijk]?.['aanwezig_' + day] || 0;
					const share = total ? present / total : 0;
					return (
						<div key={wijk} className={`village-house hut-${wijk}`}>
							<svg viewBox="0 0 100 114" aria-hidden="true">
								<clipPath id={`house-${wijk}`}><path d={HOUSE} /></clipPath>
								<path d={HOUSE} className="house-empty" />
								<g clipPath={`url(#house-${wijk})`}>
									<rect width="100" height="108" y="4" className="house-paint" style={{ transform: `translateY(${(1 - share) * 108}px)` }} />
								</g>
								<path d={HOUSE} className="house-outline" />
							</svg>
							<span className="village-present">{present}</span>
							<span className="village-label">{NAMES[wijk]}<br />van {total}</span>
						</div>
					);
				})}
			</div>
		</div>
	);
};

export default Village;
