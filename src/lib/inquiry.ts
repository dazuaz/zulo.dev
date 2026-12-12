import { services } from './business';

export const examples = {
  expenses: {
    label: 'Finance operations',
    action: 'Discuss a finance workflow',
    href: '/contact?service=delivery&interest=expenses',
    path: '/work/expenses',
  },
  vaster: {
    label: 'Lending integrations',
    action: 'Discuss a lending integration',
    href: '/contact?service=delivery&interest=vaster',
    path: '/work/vaster',
  },
};

export const topics = [
  ...services.map(({ id, label }) => ({ id, label })),
  ...Object.entries(examples).map(([id, example]) => ({ id, label: example.label })),
];

export const limits = { name: 120, email: 254, message: 5000 };

export const draftMaxBytes = 65536;
export type Draft = Record<keyof typeof limits | 'topic', string>;

export function parseDraft(text: string): Draft {
  const input = JSON.parse(text);
  const draft: Draft = { topic: '', name: '', email: '', message: '' };
  if (!input || typeof input !== 'object' || Array.isArray(input) || !Object.keys(input).length) {
    throw new Error('Expected a draft object');
  }
  for (const [key, value] of Object.entries(input)) {
    if (typeof value !== 'string' || !Object.hasOwn(draft, key)) throw new Error('Invalid field');
    if (key === 'topic') {
      if (value && !topics.some(topic => topic.id === value)) throw new Error('Unknown topic');
    } else if (value.length > limits[key as keyof typeof limits] || (key !== 'message' && /[\r\n]/.test(value))) {
      throw new Error('Invalid field value');
    }
    draft[key as keyof Draft] = value;
  }
  return draft;
}
