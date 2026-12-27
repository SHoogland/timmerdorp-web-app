// The first digit of a hut number is its wijk.
const WIJK_BY_DIGIT: Record<string, string> = { '0': 'yellow', '1': 'red', '2': 'blue', '3': 'green' };

const hutWijk = (hutNr?: string | null): string => WIJK_BY_DIGIT[String(hutNr || '')[0]] || 'onbekend';

export default hutWijk;
