export type ProductKey = 'serum' | 'gummies' | 'underarm' | 'bodywash';
export type Slot = 'am' | 'pm' | 'day';
export type Lang = 'en' | 'hi';
export type Zone = 'front' | 'top' | 'sides' | 'back';

export interface Stage {
  title: string;
  say: string;
  hiTitle: string;
  hiSay: string;
  secs: number; // 0 = tap to continue
  zone?: Zone;
}

export interface Product {
  key: ProductKey;
  name: string;
  short: string;
  size: string;
  forLine: string;
  concern: string; // used in "This week, ___ felt"
  feelQ: string;
  feelHint: string;
  packDays: number;
  url: string;
  slots: Slot[];
  routineName: string;
  routineMins: string;
  stages: Stage[];
  doneLine: string;
  hiDone: string;
  milestones: { week: number; text: string }[];
  phase: [number, number, string][];
  doubts: { q: string; a: string; from: number; to: number }[];
  reminder: Partial<Record<Slot, string>> & { label: string };
  photoHint: string;
}

export const IOS_APP = 'https://apps.apple.com/in/app/be-bodywise/id6446192851';
export const ANDROID_APP = 'https://play.google.com/store/apps/details?id=com.mosaicwellness.bebodywise';

export const PRODUCTS: Record<ProductKey, Product> = {
  serum: {
    key: 'serum',
    name: 'Hair Growth Roll-On Serum',
    short: 'Roll-On Serum',
    size: '25 ml',
    forLine: 'Hair thinning',
    concern: 'hair fall',
    feelQ: 'This week, hair fall felt',
    feelHint: 'In the shower, on the comb, on your pillow',
    packDays: 30,
    url: 'https://bebodywise.com/product/hair-growth-serum-roll-on',
    slots: ['am', 'pm'],
    routineName: 'Scalp routine',
    routineMins: '2 min',
    stages: [
      { title: 'Front', say: 'Part your hair at the front. Roll along the parting, move a little, and roll again.', hiTitle: 'आगे का हिस्सा', hiSay: 'आगे से मांग निकालें। मांग पर रोल करें, थोड़ा खिसकाएं, और फिर से रोल करें।', secs: 30, zone: 'front' },
      { title: 'Top', say: 'Work back across the top, parting by parting. On the scalp, not your hair.', hiTitle: 'ऊपर का हिस्सा', hiSay: 'मांग दर मांग पीछे की ओर बढ़ें। स्कैल्प पर लगाएं, बालों पर नहीं।', secs: 30, zone: 'top' },
      { title: 'Sides', say: 'Now both sides, above your ears. Light pressure is enough.', hiTitle: 'दोनों तरफ़', hiSay: 'अब कानों के ऊपर, दोनों तरफ़। हल्का दबाव काफ़ी है।', secs: 30, zone: 'sides' },
      { title: 'Back', say: 'Finish at the crown and the back. Massage it in gently with your fingertips.', hiTitle: 'पीछे का हिस्सा', hiSay: 'आख़िर में सिर के पीछे। उंगलियों से हल्के हाथ से मालिश करें।', secs: 30, zone: 'back' },
    ],
    doneLine: 'Leave it in. No need to wash it off.',
    hiDone: 'इसे लगा रहने दें। धोने की ज़रूरत नहीं।',
    milestones: [
      { week: 8, text: 'Baby hair growth' },
      { week: 12, text: 'Less visible thinning' },
      { week: 16, text: 'More hair volume' },
    ],
    phase: [
      [1, 2, 'Nothing will show yet. Right now the habit is the whole job.'],
      [3, 4, "Nothing shows yet, and that's normal. Most people stop right here."],
      [5, 8, 'Month 2 is when Bodywise expects baby hair. It is tiny. Look along your parting in daylight.'],
      [9, 12, 'Month 3 is when Bodywise expects less visible thinning. Trust your photos, not the mirror.'],
      [13, 99, 'Month 4 and on is when Bodywise expects more volume. Keep going.'],
    ],
    doubts: [
      { q: 'It has been weeks and I see nothing.', a: 'Expected. Bodywise asks for 3 months and puts baby hair at month 2. Stopping now restarts the wait.', from: 1, to: 12 },
      { q: 'Am I applying it right?', a: 'On the scalp only, along partings, for about 2 minutes, twice a day. The guided routine walks you through every zone.', from: 1, to: 99 },
      { q: 'Before or after washing my hair?', a: 'After. It is a leave-in, so apply on clean, dry or towel-dried hair and do not wash it off.', from: 1, to: 99 },
      { q: 'I missed a few days.', a: 'Carry on today and do not double up. Weeks matter more than any single day.', from: 2, to: 99 },
      { q: 'How much is left in the tube?', a: 'The tube is opaque, so the app estimates it from when you opened it. Tap the tube tile to adjust it.', from: 2, to: 99 },
      { q: 'Still no change after 3 months?', a: 'Ask a Bodywise expert. Hair fall has many causes, and they can tell you whether this is the right fit.', from: 12, to: 99 },
    ],
    reminder: { am: '08:00', pm: '21:30', label: 'Hair serum, 2 minutes on the scalp' },
    photoHint: 'Part your hair in the middle. Same spot, same light.',
  },
  gummies: {
    key: 'gummies',
    name: 'Biotin Hair Gummies',
    short: 'Biotin Gummies',
    size: '30 gummies',
    forLine: 'Stage 1 hair loss',
    concern: 'hair fall',
    feelQ: 'This week, hair fall felt',
    feelHint: 'In the shower, on the comb, on your pillow',
    packDays: 30,
    url: 'https://bebodywise.com/product/hair-health-gummies',
    slots: ['day'],
    routineName: 'Daily gummy',
    routineMins: '10 sec',
    stages: [
      { title: 'After a meal', say: 'One gummy after a meal. Just chew, no water needed.', hiTitle: 'खाने के बाद', hiSay: 'खाने के बाद एक गमी। बस चबाएं, पानी की ज़रूरत नहीं।', secs: 0 },
    ],
    doneLine: 'That is it for today. Same meal tomorrow.',
    hiDone: 'आज के लिए बस इतना। कल इसी समय।',
    milestones: [
      { week: 12, text: 'Visible gain in strength' },
      { week: 16, text: 'Better strength and texture' },
    ],
    phase: [
      [1, 8, 'These work from the inside, slowly. Nothing to see yet. Keep the daily habit.'],
      [9, 12, 'Month 3 is when Bodywise expects a visible gain in strength. Check your photos.'],
      [13, 99, 'Month 4 and on. Your second jar matters as much as the first.'],
    ],
    doubts: [
      { q: 'No difference after a few weeks.', a: 'Normal. Bodywise says these are not a quick fix and results take up to 3 months.', from: 1, to: 12 },
      { q: 'I missed a day.', a: 'Take your next one as usual. No need to take two.', from: 1, to: 99 },
      { q: 'Do I need water?', a: 'No. Just chew it after a meal.', from: 1, to: 99 },
      { q: 'I take other medicines.', a: 'Ask a Bodywise expert or your doctor first. Better than guessing.', from: 1, to: 99 },
    ],
    reminder: { day: '13:30', label: 'One biotin gummy, after lunch' },
    photoHint: 'Part your hair in the middle. Same spot, same light.',
  },
  underarm: {
    key: 'underarm',
    name: '6% AHA BHA Underarm Roll On',
    short: 'Underarm Roll On',
    size: '75 ml',
    forLine: 'Pigmentation and odour',
    concern: 'odour by evening',
    feelQ: 'This week, odour by evening was',
    feelHint: 'Compared with your first week',
    packDays: 60,
    url: 'https://bebodywise.com/product/6-aha-bha-underarm-roll-on-flora-75ml',
    slots: ['day'],
    routineName: 'Apply and dry',
    routineMins: '2 min',
    stages: [
      { title: 'Apply', say: 'On clean skin, roll evenly over the underarm. Two or three strokes is plenty.', hiTitle: 'लगाएं', hiSay: 'साफ़ त्वचा पर अंडरआर्म पर बराबर रोल करें। दो-तीन बार काफ़ी है।', secs: 0 },
      { title: 'Let it dry', say: 'Arms up. Dressing too soon is what leaves marks on clothes.', hiTitle: 'सूखने दें', hiSay: 'हाथ ऊपर रखें। जल्दी कपड़े पहनने से ही दाग लगते हैं।', secs: 120 },
    ],
    doneLine: 'Dry. Safe to get dressed.',
    hiDone: 'सूख गया। अब कपड़े पहन सकते हैं।',
    milestones: [{ week: 12, text: 'A change you can notice' }],
    phase: [
      [1, 2, 'Check freshness first. That is the quickest thing to notice.'],
      [3, 8, 'Colour changes slowly and is easy to miss day to day. Your photos will show it.'],
      [9, 99, 'Bodywise says you can notice a change within 3 months. Compare with week 1.'],
    ],
    doubts: [
      { q: 'It left marks on my clothes.', a: 'Use less and let it dry fully before dressing. The 2 minute dry timer is there for exactly this.', from: 1, to: 99 },
      { q: 'Odour control fades by evening.', a: 'Apply on clean, completely dry skin. If it still fades, ask a Bodywise expert before you give up.', from: 1, to: 99 },
      { q: 'No change in colour yet.', a: 'Expected early on. Bodywise says a change can show within 3 months.', from: 1, to: 12 },
      { q: 'It stings.', a: 'Stop, and do not apply on broken or irritated skin. Ask an expert before you continue.', from: 1, to: 99 },
    ],
    reminder: { day: '08:00', label: 'Underarm roll on, then 2 minutes to dry' },
    photoHint: 'Arm raised, same light, same distance.',
  },
  bodywash: {
    key: 'bodywash',
    name: '1% Salicylic Acid Body Wash',
    short: 'Salicylic Body Wash',
    size: '375 ml',
    forLine: 'Body acne and bumps',
    concern: 'breakouts',
    feelQ: 'This week, breakouts were',
    feelHint: 'Back, chest and arms, compared with week 1',
    packDays: 45,
    url: 'https://bebodywise.com/product/1-salicylic-acid-body-wash-350ml',
    slots: ['day'],
    routineName: 'Shower routine',
    routineMins: '1 min',
    stages: [
      { title: 'Lather', say: 'On wet skin, palm or loofah. Gentle circles on your back, chest and arms.', hiTitle: 'झाग बनाएं', hiSay: 'गीली त्वचा पर, हथेली या लूफ़ा से। पीठ, छाती और बाहों पर हल्के गोल घुमाव में।', secs: 45 },
      { title: 'Rinse', say: 'Rinse it off thoroughly. Moisturise after if your skin feels tight.', hiTitle: 'धो लें', hiSay: 'अच्छी तरह धो लें। त्वचा खिंची लगे तो बाद में मॉइस्चराइज़र लगाएं।', secs: 0 },
    ],
    doneLine: 'Done. Same time tomorrow.',
    hiDone: 'हो गया। कल इसी समय।',
    milestones: [{ week: 12, text: 'Best results, daily use' }],
    phase: [
      [1, 4, 'Skin can feel smoother before bumps change. Keep going.'],
      [5, 8, 'Steady is what counts. Your week 1 photo is your reference.'],
      [9, 99, 'Month 3 is the Bodywise mark for best results. Compare your photos.'],
    ],
    doubts: [
      { q: 'No results yet.', a: 'Normal early on. Bodywise says daily for 3 months for best results.', from: 1, to: 12 },
      { q: 'My skin feels dry.', a: 'Bodywise does not recommend it for very dry skin. Use it fewer days and ask an expert if it stays.', from: 1, to: 99 },
      { q: 'Will it lighten my skin?', a: 'No. The Bodywise page says it will not lighten skin. It is for acne and bumps.', from: 1, to: 99 },
      { q: 'I skip some days.', a: 'It happens. Aim for most days and let your photos tell you if it is working.', from: 1, to: 99 },
    ],
    reminder: { day: '08:00', label: 'Salicylic body wash in the shower' },
    photoHint: 'Same area, same light, same distance.',
  },
};

export const PRODUCT_ORDER: ProductKey[] = ['serum', 'gummies', 'underarm', 'bodywash'];
