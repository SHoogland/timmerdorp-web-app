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

/** A wristband number is always shown as a band. */
export const BandBadge = ({ nr }: { nr?: string | null }) => (
	<span className={`band-badge${nr ? '' : ' is-empty'}`}>
		{nr ? <><span className="visually-hidden">Bandje </span>{nr}</> : 'Nog geen bandje'}
	</span>
);
