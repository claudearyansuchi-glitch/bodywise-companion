export type ProductKey = 'serum' | 'gummies' | 'underarm' | 'bodywash';

export interface Product {
  key: ProductKey;
  name: string;
  size: string;
  label: string; // concern tag, Bodywise style
  concern: string; // used in sentences
  packDays: number; // estimated days of use per pack (editable)
  url: string;
  freqs: number[]; // days per week
  timeAsk: string;
  steps: string[];
  mistake: string;
  timeline: [number, number, string][];
  help: [string, string][];
}

export const IOS_APP = 'https://apps.apple.com/in/app/be-bodywise/id6446192851';
export const ANDROID_APP = 'https://play.google.com/store/apps/details?id=com.mosaicwellness.bebodywise';

export const PRODUCTS: Record<ProductKey, Product> = {
  serum: {
    key: 'serum',
    name: 'Hair Growth Roll-On Serum',
    size: '25 ml',
    label: 'Hair Thinning',
    concern: 'hair thinning',
    packDays: 30,
    url: 'https://bebodywise.com/product/hair-growth-serum-roll-on',
    freqs: [7, 5, 3],
    timeAsk: 'Twice a day, morning and evening, is the Bodywise routine.',
    steps: [
      'Roll the serum onto your scalp, not onto the length of your hair.',
      'Cover the whole scalp, parting by parting.',
      'Spend about 2 minutes on it, with light pressure.',
      'Leave it in. Do not apply before washing your hair. Repeat in the evening.',
    ],
    mistake:
      'Rolling over hair strands instead of the scalp. The serum is meant for the scalp only, so part your hair and roll along the partings.',
    timeline: [
      [1, 4, 'Nothing to see yet, and that is normal. Roots take time. Keep going, twice a day.'],
      [5, 8, 'Around month 2, Bodywise says baby hair growth can start to show along the parting.'],
      [9, 13, 'Around month 3, Bodywise says you may see less visible thinning. Take a photo in the same light as day 1.'],
      [14, 20, 'Month 4 and beyond is when Bodywise says hair volume can increase. Keep the routine going.'],
    ],
    help: [
      ['It has been weeks and I see nothing.', 'That is the most common doubt. The Bodywise page asks for a 3 month routine, and puts baby hair growth around month 2. Stopping now means starting the wait again.'],
      ['Am I applying it right?', 'Roll it on the scalp only, along your partings, for about 2 minutes. Not on the length of the hair. If you do that twice a day and still doubt it, ask an expert.'],
      ['Should I apply it before washing my hair?', 'No. Bodywise says it is a leave-in serum, so apply it after your hair is clean and dry or towel-dried.'],
      ['I forgot a few days.', 'Just carry on today. Do not try to catch up. What matters is the weeks, not one day.'],
      ['How do I know how much is left?', 'The tube is opaque, so it is hard to tell. The Refill tab estimates it from the days you use it, so you can reorder before it runs out.'],
    ],
  },
  gummies: {
    key: 'gummies',
    name: 'Biotin Hair Gummies',
    size: '30 gummies',
    label: 'Stage 1 Hair Loss',
    concern: 'hair fall',
    packDays: 30,
    url: 'https://bebodywise.com/product/hair-health-gummies',
    freqs: [7],
    timeAsk: 'One gummy a day, after a meal.',
    steps: [
      'Eat 1 gummy after a meal.',
      'Just chew it. No water needed.',
      'Pick a fixed meal, like lunch, so it becomes automatic.',
    ],
    mistake: 'Treating it like a quick fix. Bodywise says results come with a 3 month routine, so the daily habit is the whole job.',
    timeline: [
      [1, 8, 'Nothing visible yet. These work from the inside, slowly. The job right now is the daily habit.'],
      [9, 13, 'Around month 3, Bodywise says you may notice a visible gain in hair strength.'],
      [14, 26, 'Month 4 is when Bodywise says strength and texture improve. Your second jar matters as much as the first.'],
    ],
    help: [
      ['I see no difference after 3 weeks.', 'Normal. Bodywise says this is not an immediate solution and results take up to 3 months.'],
      ['I missed a day.', 'Take your next gummy as usual. No need to double up.'],
      ['Do I need water?', 'No. Bodywise says to simply chew it, after a meal.'],
      ['I have a medical condition or take medicines.', 'Ask a Bodywise expert or your doctor before you start. That is better than guessing.'],
      ['When do I reorder?', 'A jar has 30 gummies, so 30 days. The Refill tab shows the date to order so there is no gap.'],
    ],
  },
  underarm: {
    key: 'underarm',
    name: '6% AHA BHA Underarm Roll On',
    size: '75 ml',
    label: 'Pigmentation and Odour',
    concern: 'underarm darkness and odour',
    packDays: 60,
    url: 'https://bebodywise.com/product/6-aha-bha-underarm-roll-on-flora-75ml',
    freqs: [7, 5, 3],
    timeAsk: 'Daily is the Bodywise advice.',
    steps: [
      'Start on clean skin. Do a patch test the first time.',
      'Roll evenly on the underarm.',
      'Wait until it is completely dry before you dress.',
      'Skip it on broken or irritated skin.',
    ],
    mistake: 'Dressing before it is dry. That is what leaves marks on clothes. Give it a minute or two.',
    timeline: [
      [1, 2, 'Check freshness first. That is the quickest thing to notice.'],
      [3, 8, 'Colour changes slowly. Bodywise says you can start noticing a change within 3 months.'],
      [9, 16, 'Compare with your day 1 photo in the same light. Slow change is easy to miss day to day.'],
    ],
    help: [
      ['It left marks on my clothes.', 'Let it dry completely before dressing, and use a little less. If it keeps happening, ask an expert. It may not suit your routine.'],
      ['The odour control fades.', 'Make sure the skin is clean and dry when you apply. If it still fades, ask a Bodywise expert before you give up. There may be a better match for you.'],
      ['I see no change in colour yet.', 'Expected in the first weeks. Bodywise says you may notice a change within 3 months.'],
      ['Am I applying it wrong?', 'Check the steps on the Today tab. If you follow them and are still unhappy, that is useful to tell an expert.'],
      ['It stings or feels irritated.', 'Stop and do not apply on irritated skin. Ask an expert before you continue.'],
    ],
  },
  bodywash: {
    key: 'bodywash',
    name: '1% Salicylic Acid Body Wash',
    size: '375 ml',
    label: 'Body Acne and Bumps',
    concern: 'body acne and bumps',
    packDays: 45,
    url: 'https://bebodywise.com/product/1-salicylic-acid-body-wash-350ml',
    freqs: [7, 5, 3],
    timeAsk: 'Daily for 3 months is the Bodywise advice.',
    steps: [
      'Take some in your palm or on a loofah. Do a patch test the first time.',
      'Apply on wet skin in a gentle circular motion.',
      'Rinse thoroughly.',
    ],
    mistake: 'Stopping early. Bodywise asks for daily use for 3 months. Switching products at week 3 restarts the wait.',
    timeline: [
      [1, 4, 'Skin may feel smoother first. Bumps take longer. Keep going.'],
      [5, 8, 'Keep a steady routine. Compare with your day 1 photo.'],
      [9, 16, 'Around month 3 is the Bodywise mark for best results. Compare with your photo from day 1.'],
    ],
    help: [
      ['I do not see results yet.', 'Normal early on. Bodywise says to use it daily for 3 months for best results.'],
      ['My skin feels dry.', 'Bodywise does not recommend it for very dry skin. Use it fewer days a week and ask an expert if the dryness stays.'],
      ['Will it lighten my skin?', 'No. The Bodywise page says it will not lighten the skin. It is for body acne and bumps.'],
      ['I skip it sometimes.', 'It happens. Aim for most days. The weekly check-in shows whether it is still working for you.'],
    ],
  },
};

export const PRODUCT_ORDER: ProductKey[] = ['serum', 'gummies', 'underarm', 'bodywash'];

export const RATING_LABELS = ['Worse', 'Same', 'Bit better', 'Better', 'Much better'];

export const FREQ_LABEL = (f: number) => (f === 7 ? 'Every day' : f === 5 ? '5 days a week' : '3 days a week');
