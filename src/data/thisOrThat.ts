import { ThisOrThatPrompt } from '@/types/models';

export const thisOrThatPrompts: ThisOrThatPrompt[] = [
  { id: '1', optionA: 'Movie night', optionB: 'Dinner out' },
  { id: '2', optionA: 'Beach day', optionB: 'Mountain hike' },
  { id: '3', optionA: 'Coffee date', optionB: 'Brunch date' },
  { id: '4', optionA: 'Staycation', optionB: 'Weekend getaway' },
  { id: '5', optionA: 'Game night', optionB: 'Karaoke night' },
  { id: '6', optionA: 'Sunrise', optionB: 'Sunset' },
  { id: '7', optionA: 'Sweet snacks', optionB: 'Savory snacks' },
  { id: '8', optionA: 'Texting', optionB: 'Phone call' },
  { id: '9', optionA: 'Series binge', optionB: 'Mini documentary' },
  { id: '10', optionA: 'Cook together', optionB: 'Order in' },
];

export const getRandomThisOrThatPrompt = () => {
  const index = Math.floor(Math.random() * thisOrThatPrompts.length);
  return thisOrThatPrompts[index];
};
