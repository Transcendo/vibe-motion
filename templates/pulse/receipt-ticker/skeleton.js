/**
 * Everything you normally edit for `receipt-ticker`.
 * Every row is set to the width of the paper, so short words come out enormous. Keep them short.
 */
export const SKELETON = {
  duration: 10,
  keyframes: [0.9, 2.4, 4.4, 6.75, 8, 9.4],

  merchant: 'VIBE MOTION SOCIAL CLUB',
  serialNo: 'TABLE 042 / SHANGHAI',
  headline: 'SATURDAY BUILD TABLE',
  items: [
    { name: 'WHERE', val: 'WUJIAOCHANG' },
    { name: 'WHEN', val: 'SAT 14:30' },
    { name: 'TABLE', val: '6 BUILDERS' },
    { name: 'TOPIC', val: 'CODE VIDEO' },
    { name: 'COFFEE', val: 'PAY YOUR OWN' }
  ],
  totalLabel: 'TOTAL',
  totalValue: '2 SEATS LEFT',
  stampText: 'YOU ARE IN',
  footerNote: 'THANK YOU, COME AGAIN',

  /** Seconds: printing runs from print[0] to print[1], then the tear, then the stamp. */
  beats: { print: [0.1, 6], tear: 6.25, stamp: 8.1 }
};
