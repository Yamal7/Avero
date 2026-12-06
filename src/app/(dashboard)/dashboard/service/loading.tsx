import { CollectionSkeleton } from '@/components/collection/skeleton';
import { serviceTicketsSpec } from '@/lib/collection/specs';
import { collectionLayout } from '@/lib/collection/views';

const layout = collectionLayout(serviceTicketsSpec, null);

export default function Loading() {
  return <CollectionSkeleton layout={layout} label="Wczytywanie zgłoszeń" rows={8} />;
}