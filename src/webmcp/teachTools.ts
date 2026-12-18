import { teachAgeOptions } from '../i18n/pages/teach';
import { emptyInputSchema, WebMcpTool } from './modelContext';
import { anyOfSchema, objectSchema, stringProp } from './schemas';

export interface TeachReviewResult {
  status: 'reviewing';
  name: string;
  phone: string;
  email: string;
  experience: string;
  ages: string;
  availability: string;
}

export interface TeachInvalidResult {
  status: 'invalid';
  error: string;
}

export type TeachPrepareResult = TeachReviewResult | TeachInvalidResult;

export type TeachSendResult = { sent: true } | { sent: false; error: string };

interface TeachToolHandlers {
  apply: (input: Record<string, unknown>) => TeachPrepareResult;
  send: () => Promise<TeachSendResult>;
  reviewVisible: boolean;
}

const ageIds = teachAgeOptions.map(option => option.id);

const errorResult = objectSchema(
  {
    error: stringProp('Why the tool could not finish.'),
  },
  ['error']
);

const reviewResult = objectSchema(
  {
    status: stringProp('The form is on the review step.', { enum: ['reviewing'] }),
    name: stringProp('Name showing on the form.'),
    phone: stringProp('Phone number showing on the form.'),
    email: stringProp('Email address showing on the form.'),
    experience: stringProp('Teaching experience showing on the form.'),
    ages: stringProp('Age bands showing on the form.'),
    availability: stringProp('Availability showing on the form.'),
  },
  ['status', 'name', 'phone', 'email', 'experience', 'ages', 'availability']
);

const sentResult = objectSchema(
  {
    sent: {
      type: 'boolean',
      description: 'The teaching interest was emailed.',
      enum: [true],
    },
  },
  ['sent']
);

const notSentResult = objectSchema(
  {
    sent: {
      type: 'boolean',
      description: 'The teaching interest was not emailed.',
      enum: [false],
    },
    error: stringProp('Why the teaching interest was not emailed.'),
  },
  ['sent', 'error']
);

export const createTeachTools = ({
  apply,
  send,
  reviewVisible,
}: TeachToolHandlers): WebMcpTool[] => {
  const tools: WebMcpTool[] = [
    {
      name: 'prepare_teach_interest',
      description:
        'Fill the visible teaching interest form and open the review. This does not send or store the request.',
      inputSchema: objectSchema(
        {
          name: stringProp('Name of the person who wants to teach.'),
          phone: stringProp('Phone number where the school can reach that person.'),
          email: stringProp('Email address where the school can reach that person.'),
          experience: stringProp('Teaching experience this person wants the school to know.'),
          ages: {
            type: 'array',
            description: 'Age bands this person would teach.',
            items: stringProp('One age band.', { enum: ageIds }),
          },
          availability: stringProp('When this person can teach.'),
        },
        ['name', 'phone', 'email', 'experience', 'ages', 'availability']
      ),
      outputSchema: anyOfSchema([
        objectSchema(
          {
            status: stringProp('The form still needs corrections.', { enum: ['invalid'] }),
            error: stringProp('What to fix before the review can open.'),
          },
          ['status', 'error']
        ),
        reviewResult,
        errorResult,
      ]),
      annotations: { readOnlyHint: false },
      execute: input => apply(input),
    },
  ];

  if (reviewVisible) {
    tools.push({
      name: 'send_teach_interest',
      description:
        'Send the teaching interest that is already showing on the review. This emails the request.',
      inputSchema: emptyInputSchema,
      outputSchema: anyOfSchema([sentResult, notSentResult, errorResult]),
      annotations: { readOnlyHint: false, consequentialHint: true },
      execute: () => send(),
    });
  }

  return tools;
};
