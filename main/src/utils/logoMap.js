import iitRoorkeeLogo from '../assets/iit-roorkee-logo.png';
import ietLogo from '../assets/iet-logo.jpeg';
import infosysSpringboardLogo from '../assets/infosys-springboard-logo.jpeg';
import reckLogo from '../assets/reck-logo.jpeg';
import cdacLogo from '../assets/cdac-noida-logo.jpeg';
import stXaviersLogo from '../assets/st-xaviers-logo.png';

export const LOGO_MAP = {
  'iit-roorkee': iitRoorkeeLogo,
  iet: ietLogo,
  'infosys-springboard': infosysSpringboardLogo,
  reck: reckLogo,
  'cdac-noida': cdacLogo,
  'st-xaviers': stXaviersLogo,
};

export const LOGO_OPTIONS = [
  { value: '', label: 'None (initial letter badge)' },
  { value: 'iit-roorkee', label: 'IIT Roorkee' },
  { value: 'iet', label: 'IET Lucknow' },
  { value: 'infosys-springboard', label: 'Infosys Springboard' },
  { value: 'reck', label: 'REC Kannauj' },
  { value: 'cdac-noida', label: 'CDAC Noida' },
  { value: 'st-xaviers', label: "St. Xavier's High School" },
];

export const resolveLogo = (key) => {
  if (!key) return null;
  return LOGO_MAP[key] || null;
};
