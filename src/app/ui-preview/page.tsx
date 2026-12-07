import { notFound } from 'next/navigation';
import { Preview } from './preview';

export const metadata = { title: 'Podgląd interfejsu' };

export default function UiPreview() {
  if (process.env.NODE_ENV === 'production' && process.env.UI_PREVIEW !== '1') notFound();
  return <Preview />;
}
