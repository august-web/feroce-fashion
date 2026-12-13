import type { Metadata } from 'next'

export const metadata: Metadata = {
  title: 'Your Bag — FÉROCE',
  description: 'Review your Féroce handbag selection. Complimentary US standard shipping on every bag.',
}

export default function BagLayout({ children }: { children: React.ReactNode }) {
  return children
}
