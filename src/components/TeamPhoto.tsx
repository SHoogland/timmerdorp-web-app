import { useState } from 'react';

interface TeamPhotoProps {
	sign: string;
	/** Darkens the photo until it is tapped, so the menu stands out. */
	dimmed?: boolean;
}

/** The team photo, edge to edge, with a wooden sign nailed over its lower edge. */
const TeamPhoto = ({ sign, dimmed }: TeamPhotoProps) => {
	const [lit, setLit] = useState(false);

	return (
		<header className={`team-photo${lit ? ' is-lit' : ''}`}>
			{dimmed && (
				<button
					type="button"
					className="team-photo-shade"
					aria-label="Teamfoto lichter maken"
					aria-pressed={lit}
					onClick={() => setLit(!lit)}
				/>
			)}
			<h1 className="team-sign">{sign}</h1>
		</header>
	);
};

export default TeamPhoto;
