import photo from '../assets/header_bg.jpg';

/**
 * The top of the hut: the team photo under a roof of crossed beams, with a
 * sign nailed on. When the container is shorter than the drawing, the bottom
 * of the photo is cut off and the roof and sign stay where they are.
 */
const Gable = ({ sign }: { sign: string }) => (
	<div className="gable">
		<svg viewBox="-8 0 406 320" aria-hidden="true">
			<defs>
				<clipPath id="gable-wall"><path d="M195 24 372 137V320H18V137Z" /></clipPath>
			</defs>
			<image href={photo} x="-140" y="24" width="670" height="300" clipPath="url(#gable-wall)" />
			<path d="M400 144 180 4" className="beam-edge" />
			<path d="M400 140 180 0" className="beam" />
			<path d="M-10 144 210 4" className="beam-edge" />
			<path d="M-10 140 210 0" className="beam" />
		</svg>
		<h1 className="gable-sign">{sign}</h1>
	</div>
);

/** A plain painted gable, for the top of any other hut in the app. */
export const Roof = () => (
	<svg className="roof" viewBox="-8 0 406 146" aria-hidden="true">
		<path d="M195 20 372 137V147H18V137Z" className="roof-wall" />
		<path d="M400 144 180 4" className="beam-edge" />
		<path d="M400 140 180 0" className="beam" />
		<path d="M-10 144 210 4" className="beam-edge" />
		<path d="M-10 140 210 0" className="beam" />
	</svg>
);

export default Gable;
