/** The team photo, edge to edge, with a wooden sign nailed over its lower edge. */
const TeamPhoto = ({ sign }: { sign: string }) => (
	<header className="team-photo">
		<h1 className="team-sign">{sign}</h1>
	</header>
);

export default TeamPhoto;
