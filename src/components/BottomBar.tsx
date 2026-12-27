import React from 'react';
import Icon from './Icon';
import '../scss/BottomBar.scss';

interface BottomBarButton {
	icon: string;
	label?: string;
	/** Shown as a small counter on the icon when above zero. */
	count?: number;
	onClick: () => void;
}

interface BottomBarProps {
	buttons: BottomBarButton[];
}

const BottomBar: React.FC<BottomBarProps> = ({ buttons }) => {
	return (
		<nav className="bottom-bar">
			{buttons.map((btn, idx) => (
				<button
					key={idx}
					type="button"
					className="bottom-bar-btn"
					onClick={btn.onClick}
					aria-label={btn.count ? `${btn.label} (${btn.count})` : btn.label}
				>
					<Icon name={btn.icon} />
					{!!btn.count && <span className="bottom-bar-count" aria-hidden="true">{btn.count}</span>}
					{btn.label && <span className="bottom-bar-label">{btn.label}</span>}
				</button>
			))}
		</nav>
	);
};

export default BottomBar;
