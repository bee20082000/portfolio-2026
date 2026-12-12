import { WORKS } from '../work/WorkCarousel';

/**
 * Maps all portfolio projects to 2-digit analog TV channels (01–17),
 * plus special utility & Easter-egg channels.
 */
export const PROJECT_CHANNELS = WORKS.map((work, idx) => ({
  code: String(idx + 1).padStart(2, '0'),
  type: 'project',
  work,
}));

export const SPECIAL_CHANNELS = {
  '00': {
    code: '00',
    type: 'welcome',
    title: 'HUY-TV BROADCAST',
    subtitle: 'Creative Designer · Brands & Campaigns',
  },
  '98': {
    code: '98',
    type: 'about',
    title: 'BEHIND THE SCENES',
    subtitle: 'About Huy Nguyen · Postcard Deck',
  },
  '99': {
    code: '99',
    type: 'contact',
    title: 'HOTLINE 99',
    subtitle: 'Get in touch · Email, Phone & CV',
  },
  '42': {
    code: '42',
    type: 'easter',
    title: 'CH 42 — SECRET FREQUENCY',
    subtitle: 'You found the answer to life, design & everything.',
    accent: '#A0FF81',
  },
  '88': {
    code: '88',
    type: 'easter',
    title: 'CH 88 — LATE NIGHT PIXELS',
    subtitle: 'Still awake? Good campaigns are usually made after midnight.',
    accent: '#F39BFF',
  },
};

export const ALL_CHANNEL_CODES = [
  '00',
  ...PROJECT_CHANNELS.map((c) => c.code),
  '98',
  '99',
];

export function resolveChannel(code) {
  const padded = String(code).padStart(2, '0');
  if (SPECIAL_CHANNELS[padded]) {
    return SPECIAL_CHANNELS[padded];
  }
  const found = PROJECT_CHANNELS.find((c) => c.code === padded);
  if (found) return found;

  return {
    code: padded,
    type: 'nosignal',
    title: 'NO SIGNAL',
    subtitle: `CH ${padded} is off-air. Check the TV Guide (G) for CH 01–${String(PROJECT_CHANNELS.length).padStart(2, '0')}.`,
  };
}

export const TV_SHELL_THEMES = [
  {
    id: 'cream',
    name: 'Studio Cream',
    shell: '#F4F1EA',
    shellBorder: '#DDD7CA',
    shellShadow: '#C7C0B0',
    accent: '#FF48B0',
    remote: '#202026',
  },
  {
    id: 'lime',
    name: 'Pop Lime',
    shell: '#C4FF61',
    shellBorder: '#9CE034',
    shellShadow: '#7AB81F',
    accent: '#111111',
    remote: '#18181D',
  },
  {
    id: 'cobalt',
    name: 'Electric Cobalt',
    shell: '#2563EB',
    shellBorder: '#1D4ED8',
    shellShadow: '#1E3A8A',
    accent: '#FFD100',
    remote: '#111827',
  },
  {
    id: 'pink',
    name: 'Bubblegum Pop',
    shell: '#FF66C4',
    shellBorder: '#E545A8',
    shellShadow: '#B82B82',
    accent: '#A0FF81',
    remote: '#1F1B24',
  },
];
