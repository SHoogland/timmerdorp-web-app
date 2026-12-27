import { useState, type ReactNode } from 'react';

interface TeamPhotoProps {
	sign: string;
	/** Darkens the photo until it is tapped, so the menu stands out. */
	dimmed?: boolean;
	/** Extra line on the sign, under its title. */
	children?: ReactNode;
}

/** The team photo, edge to edge, with a wooden sign nailed over its lower edge. */
const TeamPhoto = ({ sign, dimmed, children }: TeamPhotoProps) => {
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
			<div className="team-sign">
				<h1>{sign}</h1>
				{children}
			</div>
		</header>
	);
};

export default TeamPhoto;
