import { TOUR_CHILD_COUNTS, TOUR_PROGRAMS, TourFieldErrors, TourSubmission } from '../tour/types';
import { emptyInputSchema, WebMcpTool } from './modelContext';
import { anyOfSchema, objectSchema, stringProp } from './schemas';

export interface TourInvalidResult {
  status: 'invalid';
  fields: TourFieldErrors;
}

export interface TourReviewResult {
  status: 'reviewing';
  parentName: string;
  phone: string;
  email: string;
  childCount: string;
  childAges: string;
  programInterest: string;
  preferredTimes: string;
  heardAbout: string;
  message: string;
}

export type TourPrepareResult = TourInvalidResult | TourReviewResult;

export type TourSendResult = { sent: true } | { sent: false; error: string };

interface TourToolHandlers {
  apply: (input: Record<string, unknown>) => TourPrepareResult;
  send: () => Promise<TourSendResult>;
  reviewVisible: boolean;
}

const programChoices = ['', ...TOUR_PROGRAMS];

const errorResult = objectSchema(
  {
    error: stringProp('Why the tool could not finish.'),
  },
  ['error']
);

const fieldErrors = objectSchema({
  parentName: stringProp('What to fix for the name.'),
  phone: stringProp('What to fix for the phone number.'),
  email: stringProp('What to fix for the email address.'),
  childCount: stringProp('What to fix for how many children would enroll.'),
  childAges: stringProp('What to fix for ages or grades.'),
  programInterest: stringProp('What to fix for the schedule choice.'),
  preferredTimes: stringProp('What to fix for preferred days or times.'),
  heardAbout: stringProp('What to fix for how the family heard about the school.'),
  message: stringProp('What to fix for the message.'),
});

const reviewResult = objectSchema(
  {
    status: stringProp('The form is on the review step.', { enum: ['reviewing'] }),
    parentName: stringProp('Name showing on the review.'),
    phone: stringProp('Phone number showing on the review.'),
    email: stringProp('Email address showing on the review.'),
    childCount: stringProp('How many children would enroll.', {
      enum: [...TOUR_CHILD_COUNTS],
    }),
    childAges: stringProp('Ages or grades showing on the review.'),
    programInterest: stringProp('Schedule showing on the review, or empty when none was chosen.', {
      enum: programChoices,
    }),
    preferredTimes: stringProp('Preferred days or times showing on the review.'),
    heardAbout: stringProp('How the family heard about the school, as shown on the review.'),
    message: stringProp('Message showing on the review.'),
  },
  [
    'status',
    'parentName',
    'phone',
    'email',
    'childCount',
    'childAges',
    'programInterest',
    'preferredTimes',
    'heardAbout',
    'message',
  ]
);

const sentResult = objectSchema(
  {
    sent: {
      type: 'boolean',
      description: 'The tour request was emailed.',
      enum: [true],
    },
  },
  ['sent']
);

const notSentResult = objectSchema(
  {
    sent: {
      type: 'boolean',
      description: 'The tour request was not emailed.',
      enum: [false],
    },
    error: stringProp('Why the tour request was not emailed.'),
  },
  ['sent', 'error']
);

export const createTourTools = ({
  apply,
  send,
  reviewVisible,
}: TourToolHandlers): WebMcpTool[] => {
  const tools: WebMcpTool[] = [
    {
      name: 'prepare_tour_request',
      description:
        'Fill the visible tour form and open the review. This does not send the request.',
      inputSchema: objectSchema(
        {
          parentName: stringProp('Name of the adult requesting the tour.'),
          phone: stringProp('Phone number where the school can reach that adult.'),
          email: stringProp('Email address where the school can reach that adult.'),
          childCount: stringProp('How many children would enroll.', {
            enum: [...TOUR_CHILD_COUNTS],
          }),
          childAges: stringProp('Ages or grades of the children.'),
          programInterest: stringProp(
            'Which schedule the family is asking about. Empty when they have not chosen.',
            { enum: programChoices }
          ),
          preferredTimes: stringProp('Days or times that work for a tour.'),
          heardAbout: stringProp('How the family heard about the school.'),
          message: stringProp('Anything else the family wants the school to know.'),
        },
        ['parentName', 'phone', 'email', 'childCount']
      ),
      outputSchema: anyOfSchema([
        objectSchema(
          {
            status: stringProp('The form still needs corrections.', { enum: ['invalid'] }),
            fields: fieldErrors,
          },
          ['status', 'fields']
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
      name: 'send_tour_request',
      description:
        'Send the tour request that is already showing on the review. This emails the request.',
      inputSchema: emptyInputSchema,
      outputSchema: anyOfSchema([sentResult, notSentResult, errorResult]),
      annotations: { readOnlyHint: false, consequentialHint: true },
      execute: () => send(),
    });
  }

  return tools;
};

export const tourReviewResult = (submission: TourSubmission): TourReviewResult => ({
  status: 'reviewing',
  parentName: submission.parentName,
  phone: submission.phone,
  email: submission.email,
  childCount: submission.childCount,
  childAges: submission.childAges,
  programInterest: submission.programInterest,
  preferredTimes: submission.preferredTimes,
  heardAbout: submission.heardAbout,
  message: submission.message,
});
