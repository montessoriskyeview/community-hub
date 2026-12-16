import {
  contributionSentence,
  flexibleHoursLine,
  fullTimeSchedule,
  hannahQuestionsLine,
  partTimeSchedule,
  statusBanner,
  taxSentence,
  workedExamplesSentence,
} from '../../config/publicCopy';

export const schedulePageContent = {
  title: 'Schedule & Contribution',
  intro: statusBanner,
  fullTimeProgramTitle: fullTimeSchedule.name,
  fullTimeProgramHours: fullTimeSchedule.schedule,
  fullTimeProgramDescription: fullTimeSchedule.bestFor,
  fullTimeDonation: fullTimeSchedule.donation,
  partTimeProgramTitle: partTimeSchedule.name,
  partTimeProgramHours: partTimeSchedule.schedule,
  partTimeProgramDescription: partTimeSchedule.bestFor,
  partTimeDonation: partTimeSchedule.donation,
  contributionSentence,
  workedExamplesSentence,
  hannahQuestionsLine,
  flexibleHoursLine,
  taxSentence,
};
