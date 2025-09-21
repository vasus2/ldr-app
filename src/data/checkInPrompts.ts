export const checkInPrompts = [
  'How are you feeling today?',
  'What is one small win you had today?',
  'What is something you appreciate about us right now?',
  'Is there anything you need from me today?',
  'Share a highlight from your day.',
  'What is one word to describe your mood?',
  'What is something you are looking forward to?',
  'Share a cozy idea for our next date.',
  'What made you smile today?',
  'What is one way we can support each other this week?',
  'Describe today in three words.',
  'Anything you want to vent about?',
  'What is something you are grateful for today?',
  'Which song matched your mood today?',
  'What could make tomorrow feel even better?',
];

export const pickPromptForDate = (dateKey: string) => {
  const hash = dateKey.split('-').reduce((acc, part) => acc + Number(part), 0);
  return checkInPrompts[hash % checkInPrompts.length];
};
