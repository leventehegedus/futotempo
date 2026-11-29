/**
 * Regression references from the build prompt (section 4), computed there with a separate
 * script from the definitions in section 3. Not proof that the training advice is right.
 * Do NOT edit these to make a test pass: find the cause and report it.
 *
 * Paces are m:ss per km. Tolerance: score equal at 1 decimal, paces and times within 1 s.
 */
export interface ReferenceCase {
  label: string;
  metres: number;
  time: string;
  score: string;
  easy: [fast: string, slow: string];
  marathon: string;
  threshold: string;
  interval: string;
  repetition: string;
  predictions: {
    marathon: string;
    half: string;
    '15k': string;
    '10k': string;
    '5k': string;
    '3k': string;
    '1500': string;
  };
}

export const REFERENCE_CASES: ReferenceCase[] = [
  {
    label: '5 km 40:00',
    metres: 5000,
    time: '40:00',
    score: '21.7',
    easy: ['9:45', '10:39'],
    marathon: '8:50',
    threshold: '8:14',
    interval: '7:37',
    repetition: '7:29',
    predictions: {
      marathon: '6:12:33',
      half: '3:03:27',
      '15k': '2:08:15',
      '10k': '1:23:22',
      '5k': '40:00',
      '3k': '23:25',
      '1500': '11:13',
    },
  },
  {
    label: '5 km 30:00',
    metres: 5000,
    time: '30:00',
    score: '30.8',
    easy: ['7:30', '8:13'],
    marathon: '6:43',
    threshold: '6:16',
    interval: '5:47',
    repetition: '5:32',
    predictions: {
      marathon: '4:43:39',
      half: '2:18:10',
      '15k': '1:36:09',
      '10k': '1:02:23',
      '5k': '30:00',
      '3k': '17:32',
      '1500': '8:18',
    },
  },
  {
    label: '5 km 25:00',
    metres: 5000,
    time: '25:00',
    score: '38.3',
    easy: ['6:19', '6:57'],
    marathon: '5:38',
    threshold: '5:16',
    interval: '4:51',
    repetition: '4:34',
    predictions: {
      marathon: '3:57:55',
      half: '1:55:04',
      '15k': '1:19:56',
      '10k': '51:53',
      '5k': '25:00',
      '3k': '14:34',
      '1500': '6:51',
    },
  },
  {
    label: '5 km 20:00',
    metres: 5000,
    time: '20:00',
    score: '49.8',
    easy: ['5:08', '5:39'],
    marathon: '4:32',
    threshold: '4:16',
    interval: '3:56',
    repetition: '3:37',
    predictions: {
      marathon: '3:11:17',
      half: '1:31:50',
      '15k': '1:03:46',
      '10k': '41:28',
      '5k': '20:00',
      '3k': '11:35',
      '1500': '5:25',
    },
  },
  {
    label: '5 km 15:00',
    metres: 5000,
    time: '15:00',
    score: '69.6',
    easy: ['3:55', '4:19'],
    marathon: '3:25',
    threshold: '3:15',
    interval: '3:00',
    repetition: '2:41',
    predictions: {
      marathon: '2:23:55',
      half: '1:08:43',
      '15k': '47:48',
      '10k': '31:10',
      '5k': '15:00',
      '3k': '8:37',
      '1500': '4:02',
    },
  },
  {
    label: '10 km 50:00',
    metres: 10000,
    time: '50:00',
    score: '40.0',
    easy: ['6:07', '6:43'],
    marathon: '5:26',
    threshold: '5:05',
    interval: '4:41',
    repetition: '4:23',
    predictions: {
      marathon: '3:49:34',
      half: '1:50:52',
      '15k': '1:17:01',
      '10k': '50:00',
      '5k': '24:06',
      '3k': '14:02',
      '1500': '6:35',
    },
  },
  {
    label: 'Half 1:45:00',
    metres: 21097.5,
    time: '1:45:00',
    score: '42.6',
    easy: ['5:49', '6:24'],
    marathon: '5:10',
    threshold: '4:50',
    interval: '4:27',
    repetition: '4:09',
    predictions: {
      marathon: '3:37:50',
      half: '1:45:00',
      '15k': '1:12:55',
      '10k': '47:22',
      '5k': '22:50',
      '3k': '13:16',
      '1500': '6:13',
    },
  },
  {
    label: 'Marathon 2:59:00',
    metres: 42195,
    time: '2:59:00',
    score: '53.9',
    easy: ['4:49', '5:19'],
    marathon: '4:15',
    threshold: '4:00',
    interval: '3:41',
    repetition: '3:22',
    predictions: {
      marathon: '2:59:00',
      half: '1:25:47',
      '15k': '59:35',
      '10k': '38:46',
      '5k': '18:42',
      '3k': '10:49',
      '1500': '5:03',
    },
  },
  {
    label: 'Marathon 4:30:00',
    metres: 42195,
    time: '4:30:00',
    score: '32.8',
    easy: ['7:09', '7:51'],
    marathon: '6:24',
    threshold: '5:58',
    interval: '5:30',
    repetition: '5:14',
    predictions: {
      marathon: '4:30:00',
      half: '2:11:14',
      '15k': '1:31:17',
      '10k': '59:13',
      '5k': '28:30',
      '3k': '16:38',
      '1500': '7:51',
    },
  },
];
