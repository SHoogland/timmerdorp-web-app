import { useState, type ReactNode } from 'react';

interface TeamPhotoProps {
	sign: string;
	/** Shown on the photo, which is darkened for it. A tap on the photo clears both away. */
	children?: ReactNode;
}

/** The team photo, edge to edge, with a wooden sign nailed over its lower edge. */
const TeamPhoto = ({ sign, children }: TeamPhotoProps) => {
	const [lit, setLit] = useState(false);

	return (
		<header className={`team-photo${lit ? ' is-lit' : ''}`}>
			{children && (
				<button
					type="button"
					className="team-photo-shade"
					aria-label="Hele teamfoto tonen"
					aria-pressed={lit}
					onClick={() => setLit(!lit)}
				/>
			)}
			{children}
			<h1 className="team-sign">{sign}</h1>
		</header>
	);
};

export default TeamPhoto;
