import { NavigateFunction } from 'react-router-dom';
import { donationPolicy } from '../config/donationPolicy';
import {
  area,
  director,
  email,
  flexibleSchedule,
  fullTimeSchedule,
  partTimeSchedule,
  phone,
  privacySentence,
} from '../config/publicCopy';
import { ANSWER_TOPICS, ANSWERS, isAnswerTopic } from './answers';
import { emptyInputSchema, WebMcpTool } from './modelContext';
import { isPublicPagePath, livePath, PUBLIC_PAGE_PATHS } from './publicPages';
import { anyOfSchema, objectSchema, stringProp } from './schemas';

interface SiteToolHandlers {
  pathname: string;
  hash: string;
  navigate: NavigateFunction;
}

const text = (value: unknown): string => (typeof value === 'string' ? value : '');

const errorResult = objectSchema(
  {
    error: stringProp('Why the tool could not finish.'),
  },
  ['error']
);

const pageResult = objectSchema(
  {
    path: stringProp('Path of the page on screen, including a hash when there is one.'),
    title: stringProp('Title of the document on screen.'),
  },
  ['path', 'title']
);

const programResult = objectSchema({
  name: stringProp('Name of the schedule.'),
  schedule: stringProp('Days and hours for that schedule.'),
  suggestedDonation: stringProp('Suggested donation for that schedule.'),
  bestFor: stringProp('Families that schedule is meant for.'),
}, ['name', 'schedule', 'suggestedDonation', 'bestFor']);

export const createSiteTools = ({
  pathname,
  hash,
  navigate,
}: SiteToolHandlers): WebMcpTool[] => {
  const here = livePath(pathname, hash);

  return [
    {
      name: 'get_page_context',
      description:
        'Read the path and title of the page currently on screen. Nothing on the page changes.',
      inputSchema: emptyInputSchema,
      outputSchema: anyOfSchema([pageResult, errorResult]),
      annotations: { readOnlyHint: true },
      execute: () => ({ path: here, title: document.title }),
    },
    {
      name: 'navigate_to_page',
      description:
        'Open one public page on this site. The page on screen changes. Private and admin pages stay closed.',
      inputSchema: objectSchema(
        {
          path: stringProp('Public page to open.', { enum: [...PUBLIC_PAGE_PATHS] }),
        },
        ['path']
      ),
      outputSchema: anyOfSchema([
        objectSchema(
          {
            path: stringProp('Page now on screen.'),
          },
          ['path']
        ),
        objectSchema(
          {
            path: stringProp('Page that stayed on screen.'),
            error: stringProp('Why the page did not change.'),
          },
          ['path', 'error']
        ),
        errorResult,
      ]),
      annotations: { readOnlyHint: true },
      execute: input => {
        const path = text(input.path);
        if (!isPublicPagePath(path)) {
          return { path: here, error: 'That page is not available from here.' };
        }
        if (path === '/#programs') {
          navigate({ pathname: '/', hash: '#programs' });
        } else {
          navigate(path);
        }
        return { path };
      },
    },
    {
      name: 'get_contact',
      description:
        'Read the public contact details for the director. The campus street address is not included. Nothing on the page changes.',
      inputSchema: emptyInputSchema,
      outputSchema: anyOfSchema([
        objectSchema(
          {
            name: stringProp('Name of the director.'),
            role: stringProp('Role of the director.'),
            phone: stringProp('Public phone number.'),
            email: stringProp('Public email address.'),
            area: stringProp('Public area description. This is not a street address.'),
            privacy: stringProp('When the campus address is shared.'),
          },
          ['name', 'role', 'phone', 'email', 'area', 'privacy']
        ),
        errorResult,
      ]),
      annotations: { readOnlyHint: true },
      execute: () => ({
        name: director.name,
        role: director.role,
        phone,
        email,
        area,
        privacy: privacySentence,
      }),
    },
    {
      name: 'get_programs',
      description:
        'Read schedules and suggested donations for part-time, full-time, and drop-in. Nothing on the page changes.',
      inputSchema: emptyInputSchema,
      outputSchema: anyOfSchema([
        objectSchema(
          {
            programs: {
              type: 'array',
              description: 'Schedules and suggested donations.',
              items: programResult,
            },
            familyContribution: stringProp('How a family contributes.'),
            legalStatus: stringProp('Nonprofit status of suggested donations.'),
          },
          ['programs', 'familyContribution', 'legalStatus']
        ),
        errorResult,
      ]),
      annotations: { readOnlyHint: true },
      execute: () => ({
        programs: [
          {
            name: partTimeSchedule.name,
            schedule: donationPolicy.programs.partTime.schedule,
            suggestedDonation: donationPolicy.programs.partTime.monthlySuggestedDonation,
            bestFor: donationPolicy.programs.partTime.bestFor,
          },
          {
            name: fullTimeSchedule.name,
            schedule: donationPolicy.programs.fullTime.schedule,
            suggestedDonation: donationPolicy.programs.fullTime.monthlySuggestedDonation,
            bestFor: donationPolicy.programs.fullTime.bestFor,
          },
          {
            name: flexibleSchedule.name,
            schedule: donationPolicy.programs.flexible.schedule,
            suggestedDonation: donationPolicy.programs.flexible.monthlySuggestedDonation,
            bestFor: donationPolicy.programs.flexible.bestFor,
          },
        ],
        familyContribution: donationPolicy.familyParticipation.sentence,
        legalStatus: donationPolicy.legalStatus,
      }),
    },
    {
      name: 'answer_question',
      description: 'Read a published answer about the school. Nothing on the page changes.',
      inputSchema: objectSchema(
        {
          topic: stringProp('Published question to answer.', { enum: [...ANSWER_TOPICS] }),
        },
        ['topic']
      ),
      outputSchema: anyOfSchema([
        objectSchema(
          {
            topic: stringProp('Published question that was answered.', {
              enum: [...ANSWER_TOPICS],
            }),
            answer: stringProp('Published answer for that question.'),
          },
          ['topic', 'answer']
        ),
        objectSchema(
          {
            error: stringProp('Why that question could not be answered.'),
            topics: {
              type: 'array',
              description: 'Published questions that can be answered.',
              items: stringProp('One published question.', { enum: [...ANSWER_TOPICS] }),
            },
          },
          ['error', 'topics']
        ),
        errorResult,
      ]),
      annotations: { readOnlyHint: true },
      execute: input => {
        const topic = text(input.topic);
        if (!isAnswerTopic(topic)) {
          return { error: 'Choose a published question.', topics: [...ANSWER_TOPICS] };
        }
        return { topic, answer: ANSWERS[topic] };
      },
    },
  ];
};
