// Policy pages. Legal text is the brand's to supply: state only what the app itself does, never invent terms.
import type { IconName } from '@/components/ui';
import { STORE } from '@/config/store';
import { rupees } from '@/lib/pricing';

export type Policy = { id: string; title: string; icon: IconName; now: [string, string][]; pending: string[] };

export const POLICIES: Policy[] = [
  {
    id: 'shipping',
    title: 'Shipping policy',
    icon: 'truck-outline',
    now: [
      ['Free delivery', `On orders above ${rupees(STORE.shipping.freeAbove)}`],
      ['Local delivery', `${rupees(STORE.shipping.local)} (demo rate)`],
      ['Within the state', `${rupees(STORE.shipping.sameState)} (demo rate)`],
      ['Other states', `${rupees(STORE.shipping.otherState)} (demo rate)`],
    ],
    pending: ['Courier partners and dispatch times', 'Areas that cannot be served', 'Damaged or lost parcels'],
  },
  {
    id: 'returns',
    title: 'Returns & refunds',
    icon: 'backup-restore',
    now: [],
    pending: ['Return window for medicines, jhulas and devotional items', 'Items that cannot be returned', 'How and when refunds are paid'],
  },
  {
    id: 'privacy',
    title: 'Privacy policy',
    icon: 'shield-lock-outline',
    now: [['This preview', 'Your profile, addresses and orders are stored only on this phone. No card, bank or UPI details are kept.']],
    pending: ['What the server will collect once connected', 'Sharing with payment and courier partners', 'How to delete your data'],
  },
  {
    id: 'terms',
    title: 'Terms of use',
    icon: 'file-document-outline',
    now: [['This preview', 'Products, prices and orders are demo data. No payment is taken and nothing is shipped.']],
    pending: ['Terms of sale', 'Prescription and medical supervision rules', 'Disputes and governing law'],
  },
];
