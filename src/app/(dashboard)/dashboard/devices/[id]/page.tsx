/* M1.3 Karta urządzenia UR-… — kompozycja rdzeń + opcjonalna sekcja pakietu HVACR. */
import { notFound } from 'next/navigation';
import { deviceDetailSchema } from '@hvac/api-client';
import { requireSession } from '@/lib/auth';
import { extensionsForOrg, packageEnabled } from '@/lib/extensions';
import { DeviceDetailView } from '@/components/devices/device-detail-view';
import { HvacrDeviceFgasSection } from '@/packages/hvacr/device-fgas-section';

export default async function DevicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { db } = await requireSession();
  const detail = await db.rpc('device_detail', { p_id: id });
  if (detail.error?.code === '42501' || detail.error?.code === 'P0001') notFound();
  if (detail.error) throw new Error('Nie udało się pobrać urządzenia.');
  const device = deviceDetailSchema.parse(detail.data);
  const extensions = await extensionsForOrg(db);
  const showFgas =
    packageEnabled(extensions, 'hvacr') &&
    extensions.sections.some((s) => s.id === 'hvacr.device.fgas');

  return (
    <DeviceDetailView
      device={device}
      fgasSection={showFgas && device.fgas ? <HvacrDeviceFgasSection fgas={device.fgas} /> : null}
    />
  );
}
