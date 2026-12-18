import {
  ageDescription,
  contributionSentence,
  flexibleHoursFaqAnswer,
  flexibleHoursLine,
  flexibleSchedule,
  fullTimeSchedule,
  kindergartenIsOwnProgram,
  middleSchoolThroughEighth,
  partTimeSchedule,
  questionsLine,
  vettingFaqAnswer,
  workedExamplesSentence,
} from '../config/publicCopy';
import { registrationPageContent } from '../i18n/pages/registration';

export const ANSWER_TOPICS = [
  'who_its_for',
  'teachers',
  'contribution',
  'schedules',
  'hours',
  'enrollment',
] as const;

export type AnswerTopic = (typeof ANSWER_TOPICS)[number];

const scheduleSentence = (name: string, schedule: string, donation: string): string =>
  `${name} is ${schedule}. Suggested donation: ${donation}.`;

/** Published answers already shown on the site, read from the shared copy. */
export const ANSWERS: Record<AnswerTopic, string> = {
  who_its_for: `Families who homeschool in Nevada. We welcome ${ageDescription}. ${kindergartenIsOwnProgram} ${middleSchoolThroughEighth} A tour is the next step.`,
  teachers: vettingFaqAnswer,
  contribution: `${contributionSentence} ${workedExamplesSentence} ${questionsLine}`,
  schedules: [
    scheduleSentence(
      partTimeSchedule.name,
      partTimeSchedule.schedule,
      partTimeSchedule.donation
    ),
    scheduleSentence(
      fullTimeSchedule.name,
      fullTimeSchedule.schedule,
      fullTimeSchedule.donation
    ),
    scheduleSentence(
      flexibleSchedule.name,
      flexibleSchedule.schedule,
      flexibleSchedule.donation
    ),
    flexibleHoursLine,
  ].join(' '),
  hours: flexibleHoursFaqAnswer,
  enrollment: `${registrationPageContent.ageLine} ${registrationPageContent.heroDescription} ${registrationPageContent.processDescription} ${registrationPageContent.joinDescription}`,
};

export const isAnswerTopic = (value: string): value is AnswerTopic =>
  (ANSWER_TOPICS as readonly string[]).includes(value);
