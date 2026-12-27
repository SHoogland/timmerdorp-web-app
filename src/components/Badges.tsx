import type React from 'react';
import hutWijk from '../utils/hutWijk';

interface HutBadgeProps {
	nr?: string | null;
	large?: boolean;
}

/** A hut number is always shown as a little house in the colour of its wijk. */
export const HutBadge = ({ nr, large }: HutBadgeProps) => (
	<span className={`hut-badge-house hut-${hutWijk(nr)}${large ? ' is-large' : ''}`} role="img" aria-label={nr ? `Hutje ${nr}` : 'Nog geen hutje'}>
		{nr || '?'}
	</span>
);

/** A wristband number is always shown on a closed band, seen slightly from above. */
export const BandBadge = ({ nr }: { nr?: string | null }) =>
	nr ? (
		<span className="band-badge">
			<svg viewBox="0 0 64 38" aria-hidden="true">
				<path className="band-back" d="M1 12A31 11 0 0 1 63 12L59 14A27 7 0 0 0 5 14Z" />
				<path className="band-front" d="M1 12Q32 20 63 12V29Q32 37 1 29Z" />
			</svg>
			<span className="visually-hidden">Bandje </span>
			<span className="band-badge-nr">{nr}</span>
		</span>
	) : (
		<span className="band-badge-empty">Nog geen bandje</span>
	);

/** The same band, large, with an input in its window. */
export const BandField = ({ children }: { children: React.ReactNode }) => (
	<span className="band-field">
		<svg viewBox="0 0 350 136" aria-hidden="true">
			<path className="band-back" d="M2 36C40 -8 310 -8 348 36L334 40C296 10 54 10 16 40Z" />
			<path className="band-front" d="M2 34Q175 66 348 34V102Q175 134 2 102Z" />
			<path className="band-edge" d="M2 97Q175 129 348 97V102Q175 134 2 102Z" />
			<path className="band-window" d="M58 53Q175 67 292 53V97Q175 111 58 97Z" />
		</svg>
		{children}
	</span>
);
