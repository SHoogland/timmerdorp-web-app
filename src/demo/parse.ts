// Stand-in for the Parse SDK, used only by `npm run demo` (see vite.config.ts).
// Every child, admin and phone number here is invented. State lives in memory
// and resets on reload.

// Timmerdorp runs Tuesday to Friday and most screens are empty outside those
// days, so the demo always plays on a Wednesday.
Date.prototype.getDay = () => 3;

type Row = Record<string, any>;

class FakeObject {
	constructor(private data: Row) { }
	get(key: string) { return this.data[key]; }
	set(key: string, value: any) { this.data[key] = value; }
}

let seed = 7;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const pick = <T,>(list: T[]): T => list[Math.floor(random() * list.length)];
const pad = (n: number, length = 3) => String(n).padStart(length, '0');

const FIRST = ['Noor', 'Daan', 'Saar', 'Finn', 'Lotte', 'Sem', 'Fenna', 'Bram', 'Julia', 'Thijs', 'Roos', 'Luuk', 'Evi', 'Mees', 'Sofie', 'Jip', 'Liv', 'Teun', 'Isa', 'Guus', 'Pien', 'Ties', 'Maud', 'Hidde', 'Floor', 'Siem', 'Nina', 'Joep', 'Yara', 'Olivier'];
const LAST = ['de Boer', 'Zonneveld', 'Kuiper', 'van Dam', 'Bakker', 'Groot', 'Visser', 'Molenaar', 'Dekker', 'Schipper', 'van der Meer', 'Hoekstra', 'Timmerman', 'Smit', 'Winter', 'Brouwer', 'Koster', 'Vos', 'Mulder', 'Prins'];
const ADMINS = [['Demo Vrijwilliger', 'blue'], ['Karin Houtman', 'yellow'], ['Joris Spijker', 'red'], ['Marloes Zaag', 'green'], ['Pim Plank', 'blue'], ['Tessa Hamer', 'fuchsia'], ['Wout Beitel', 'white']];
const WIJKEN = ['yellow', 'red', 'blue', 'green'];
const DAYS = ['di', 'wo', 'do', 'vr'];

const tickets: Row[] = [];
for (let i = 0; i < 336; i++) {
	const wijk = i % 4;
	const hasHut = i < 324;
	const birthdayDay = i % 41 === 0 ? 11 + ((i / 41) % 4) : 0;
	const month = birthdayDay ? 8 : 1 + Math.floor(random() * 12);
	const day = birthdayDay || 1 + Math.floor(random() * 28);
	const present = random() < 0.62 + wijk * 0.08;
	tickets.push({
		id: 'demo' + pad(i),
		firstName: FIRST[i % FIRST.length],
		lastName: LAST[(i * 7 + Math.floor(i / 30)) % LAST.length],
		wristband: i < 330 ? pad(i + 1) : '',
		hutNr: hasHut ? wijk + pad(1 + Math.floor(i / 4 / 5), 2) : '',
		birthdate: `${pad(day, 2)}-${pad(month, 2)}-${2015 + Math.floor(random() * 5)}`,
		opmerkingen: i % 6 === 0 ? pick(['Allergisch voor noten', 'Heeft een pufje bij zich', 'Mag zelf naar huis fietsen']) : '',
		naam_huisarts: 'Huisartsenpraktijk De Demo',
		tel_huisarts: '072 000 00 00',
		tel1: '06 00 00 00 ' + pad(i % 100, 2),
		tel2: '',
		parent_email: `ouder${i}@example.com`,
		hasSole: i % 3 === 0,
		collectedSole: i % 6 === 0,
		aanwezig_di: random() < 0.94,
		aanwezig_wo: present,
	});
}

const event = (eventType: string, ticket: Row, minutesAgo: number, extra: Row = {}) => new FakeObject({
	eventType,
	adminName: ADMINS[minutesAgo % ADMINS.length][0],
	datetime: new Date(new Date().setHours(11, 0, 0, 0) - minutesAgo * 60000),
	ticket: new FakeObject(ticket),
	...extra,
});
const historyFor = (t: Row) => [
	...(t.aanwezig_wo ? [event('marked-present', t, 95)] : []),
	...(t.hutNr ? [event('set-hutnr', t, 130, { old: '', new: t.hutNr })] : []),
	...(t.wristband ? [event('gave-wristband', t, 171, { old: '', new: t.wristband })] : []),
];

const admins = ADMINS.map(([name], i) => ({ name, email: i ? `beheerder${i}@example.com` : 'demo@example.com' }));
let potentialAdmins = [{ name: 'Nieuwe Vrijwilliger', email: 'nieuw@example.com' }];

const labels: Row = {
	birthdate: 'Geboortedatum', wristband: 'Polsbandje', hutNr: 'Hutnummer', opmerkingen: 'Opmerkingen', hasSole: 'Zooltjes besteld',
	naam_huisarts: 'Naam huisarts', tel_huisarts: 'Telefoon huisarts', tel1: 'Telefoon ouder 1', tel2: 'Telefoon ouder 2', parent_email: 'E-mail ouder/verzorger',
};
const ticketPropertiesMap = Object.fromEntries(Object.entries(labels).map(([key, label]) => [key, { label }]));

const byId = (id: string) => tickets.find((t) => t.id === id);

const wijkStats = () => {
	const tally = (list: Row[]) => Object.fromEntries([
		['count', list.length],
		...DAYS.map((d) => ['aanwezig_' + d, list.filter((t) => t['aanwezig_' + d]).length]),
	]);
	const quarters: Row = { hutlozen: tally(tickets.filter((t) => !t.hutNr)) };
	WIJKEN.forEach((w, i) => { quarters[w] = tally(tickets.filter((t) => t.hutNr[0] === String(i))); });
	const birthdays: Row = {};
	DAYS.forEach((d, i) => {
		const kids = tickets.filter((t) => t.birthdate.startsWith(`${11 + i}-08`))
			.map((t) => ({ name: `${t.firstName} ${t.lastName}`, hutNr: t.hutNr, newAge: 2026 - Number(t.birthdate.slice(-4)) }));
		birthdays[d] = { count: kids.length, kids };
	});
	return {
		response: 'success', ...tally(tickets), quarters, birthdays,
		haveHutnr: tickets.filter((t) => t.hutNr).length,
		haveWristband: tickets.filter((t) => t.wristband).length,
		adminList: ADMINS.map(([naam, wijk], i) => {
			const di = 64 - i * 8, wo = 41 - i * 5 + (i % 2) * 9;
			return { naam, wijk, di, wo, do: 0, vr: 0, total: di + wo, isYou: i === 0 };
		}),
	};
};

const functions: Record<string, (p: Row) => any> = {
	checkIfLoggedIn: () => ({ result: true, admin: true, wijk: localStorage.getItem('wijkName') || 'blue' }),
	wijkStats,
	search: ({ searchTerm }) => {
		const q = searchTerm.toLowerCase().replace(/ /g, '');
		return {
			response: 'success',
			tickets: tickets.filter((t) => (t.firstName + t.lastName).toLowerCase().replace(/ /g, '').includes(q) || t.wristband === q || t.hutNr === q).map((t) => ({ ...t })),
		};
	},
	searchHut: ({ hutNr }) => {
		const inHut = tickets.filter((t) => t.hutNr === hutNr);
		return { response: 'success', tickets: inHut.map((t) => ({ ...t })), history: inHut.map((t, i) => event('set-hutnr', t, 130 + i, { old: '', new: hutNr })) };
	},
	setHutNr: ({ id, hutNr }) => { byId(id)!.hutNr = hutNr || ''; return { response: 'success' }; },
	findChildById: ({ id }) => {
		const ticket = byId(id);
		return ticket ? { response: 'success', ticket: { ...ticket }, history: historyFor(ticket), ticketPropertiesMap, canEditTickets: true } : { response: 'not_found' };
	},
	findChildByWristband: ({ wristband }) => {
		const ticket = tickets.find((t) => t.wristband === wristband);
		return ticket ? { response: 'success', ticket: { ...ticket } } : { response: 'not_found' };
	},
	togglePresence: ({ ticket, day }) => {
		const t = byId(ticket.id)!;
		t['aanwezig_' + day] = !t['aanwezig_' + day];
		return { response: 'success', newPresence: t['aanwezig_' + day] };
	},
	assignWristband: ({ id, wristband }) => {
		if (tickets.some((t) => t.wristband === wristband && t.id !== id)) return { response: 'duplicate' };
		byId(id)!.wristband = wristband;
		return { response: 'success' };
	},
	collectSole: ({ id }) => { byId(id)!.collectedSole = true; return { response: 'success' }; },
	saveTicketEdit: ({ ticket }) => { Object.assign(byId(ticket.id)!, ticket, { history: undefined }); return { message: 'success' }; },
	getPresencesByTime: () => {
		// First entry holds totals, later ones only the difference, like the API.
		const entries: Row[] = [{ h: 8, m: 40, t: 8, y: 2, r: 2, b: 2, g: 2 }];
		for (let i = 1; i < 60; i++) {
			const minutes = 8 * 60 + 40 + i * 2;
			const n = () => Math.round(random() * 3 * Math.sin((i / 60) * Math.PI));
			const [y, r, b, g] = [n(), n(), n(), n()];
			entries.push({ h: Math.floor(minutes / 60), m: minutes % 60, y, r, b, g, t: y + r + b + g });
		}
		return { response: 'success', entries, currentTime: null };
	},
	getAdmins: ({ justMoreHistory }) => justMoreHistory
		? { result: [] }
		: { admins: [...admins], potentialAdmins: [...potentialAdmins], history: tickets.slice(0, 12).flatMap(historyFor), historyLength: tickets.slice(0, 12).flatMap(historyFor).length },
	addAdmin: ({ email }) => { potentialAdmins = potentialAdmins.filter((a) => a.email !== email); return { success: true }; },
	removeAdmin: () => ({ success: true }),
	setAdminWijk: () => ({ response: 'success' }),
};

// Settings.tsx shows the admin tools to this address only.
const USERNAME = 'stanvanbaarsen@hotmail.com';
const user = {
	id: 'demo',
	get: (key: string) => ({ username: USERNAME, email: USERNAME, firstName: 'Demo', lastName: 'Vrijwilliger' } as Row)[key],
	fetch: async () => user,
};
const LOGGED_OUT = 'demoLoggedOut';

const Parse = {
	serverURL: '',
	initialize: () => { },
	Error: { INVALID_SESSION_TOKEN: 209 },
	User: {
		current: () => (sessionStorage.getItem(LOGGED_OUT) ? null : user),
		logIn: async () => { sessionStorage.removeItem(LOGGED_OUT); return user; },
		logOut: async () => { sessionStorage.setItem(LOGGED_OUT, '1'); },
	},
	Cloud: {
		run: async (name: string, params: Row = {}) => {
			await new Promise((resolve) => setTimeout(resolve, 150));
			const fn = functions[name.replace(/^app-/, '')];
			if (!fn) throw new Error(`Niet beschikbaar in de demo: ${name}`);
			return fn(params);
		},
	},
};

export default Parse;
