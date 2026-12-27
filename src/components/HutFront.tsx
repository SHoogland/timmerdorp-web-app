/** The front of the hut on the hut page: a gable with two beams, and the wall. */
const HutFront = ({ painted }: { painted?: boolean }) => (
	<div className={`hut-front${painted ? ' is-paint' : ''}`} aria-hidden="true">
		<svg className="roof" viewBox="-8 0 406 146">
			<path d="M195 20 372 137V147H18V137Z" className="roof-wall" />
			<path d="M400 144 180 4" className="beam-edge" />
			<path d="M400 140 180 0" className="beam" />
			<path d="M-10 144 210 4" className="beam-edge" />
			<path d="M-10 140 210 0" className="beam" />
		</svg>
		<div className="front-wall" />
	</div>
);

export default HutFront;
