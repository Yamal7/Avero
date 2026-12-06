import { CollectionSkeleton } from '@/components/collection/skeleton';
import { objectsSpec } from '@/lib/collection/specs';
import { collectionLayout } from '@/lib/collection/views';

const layout = collectionLayout(objectsSpec, null);

export default function Loading() {
  return <CollectionSkeleton layout={layout} label="Wczytywanie listy obiektów" lines />;
}
