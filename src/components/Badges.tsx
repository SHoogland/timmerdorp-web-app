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

/** The same little house, as an icon for in a button. */
export const HutIcon = () => (
	<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3 21 10.5V21H3V10.5Z" /></svg>
);

/** A wristband number, always written the same way. */
export const BandBadge = ({ nr }: { nr?: string | null }) => (
	<span className="band-badge">{nr ? <>Bandje <b>{nr}</b></> : 'Nog geen bandje'}</span>
);
