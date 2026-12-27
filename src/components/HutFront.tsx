/** The front of the hut on the hut page: a gable with two beams, and the wall. */
const HutFront = ({ isPaint, paint }: { isPaint?: boolean; paint?: string }) => (
	<div className={`hut-front${isPaint ? ` is-paint theme-${paint || 'blue'}` : ''}`} aria-hidden="true">
		<div className="front-gable" />
		<div className="front-wall" />
		<svg className="roof" viewBox="-8 0 406 146">
			<path d="M400 144 180 4" className="beam-edge" />
			<path d="M400 140 180 0" className="beam" />
			<path d="M-10 144 210 4" className="beam-edge" />
			<path d="M-10 140 210 0" className="beam" />
		</svg>
	</div>
);

export default HutFront;
