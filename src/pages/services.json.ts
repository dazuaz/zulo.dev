import type { APIRoute } from 'astro';
import { services } from '../lib/business';
import { draftMaxBytes, examples, limits, topics } from '../lib/inquiry';

export const prerender = true;

export const GET: APIRoute = ({ site }) => {
  const url = (path: string) => new URL(path, site).href;
  return Response.json({
    provider: 'Zulo',
    terms: 'Timing and fees depend on scope. An inquiry requests an email reply and makes no booking or purchase.',
    services: services.map(({ id, label, description, deliverables, number, action }) => ({
      id, name: label, description, deliverables,
      url: url('/services#service-' + number),
      inquiry: { action, url: url('/contact?service=' + id) },
      caseStudies: id === 'delivery' ? Object.values(examples).map(example => ({
        topic: example.label, url: url(example.path), inquiry: url(example.href),
      })) : [],
    })),
    inquiry: {
      url: url('/contact'),
      privacy: url('/privacy'),
      instructions: [
        'Prepare a draft only. Fill the form or give the customer a local UTF-8 JSON file to open under Draft options.',
        'Use only the fields below. Omit unknown details. Never put personal information in a URL.',
        'Hand off to the customer to review and send on the site. Automated submissions are rejected.',
        'Only report acceptance when the page shows a reference. If uncertain, retry the unchanged inquiry in the same tab within one hour. After that, email Daniel with the reference.',
      ],
      draft: {
        file: 'zulo-inquiry.json', maxBytes: draftMaxBytes,
        fields: { topic: topics, name: 'Customer name', email: 'Reply address', message: 'Describe the operation, systems, problem and desired outcome. Omit confidential records.' },
        requiredToSend: Object.keys(limits), maxLength: limits,
        example: { topic: 'expenses', message: 'Can you help us reconcile invoices while keeping approvals with finance?' },
      },
    },
  });
};
