/**
 * Coaching mention. Only the supplied text: no testimonials, client numbers, results,
 * certifications or other claims. If `contact` is empty, the button and address are hidden.
 */
export const coach = {
  name: 'Hegedüs Levente',
  heading: 'Segítsek a felkészülésben?',
  intro:
    'Hegedüs Levente vagyok, futó és futóedző. A maratont 3 órán belül futottam. Ha a tempók mellé személyre szabott segítséget is szeretnél, írj nekem, és beszéljük át a céljaidat.',
  buttonLabel: 'Írj nekem',
  emailSubject: 'Edzői érdeklődés',
  // TODO: replace dummy email with the real contact before release
  contact: 'pelda@example.com',
  /** The "Edzéstervezés" page. */
  page: {
    title: 'Edzéstervezés – Tempózóna',
    titleLine1: 'Edzéstervezés',
    titleLine2: 'a céljaidhoz.',
  },
  /** Optional own running photo (path under /public). Hidden when null. */
  photo: null as { src: string; alt: string } | null,
} as const;
