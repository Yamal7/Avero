/** Pakiet P:HVACR — rejestruje się w punktach rozszerzeń; rdzeń go nie importuje. */

import type { ExtensionPackageManifest } from '@/lib/extensions/types';

export const hvacrPackage: ExtensionPackageManifest = {
  id: 'hvacr',
  name: 'HVACR',
  version: '0.1.0',
  requiresCoreModules: ['devices', 'maintenance', 'catalog', 'stock'],
  legalObligations: true,
  recordTypes: [
    {
      id: 'hvacr.device.refrigeration',
      entity: 'device',
      label: 'Urządzenie chłodnicze',
      fields: [
        { key: 'refrigerant', label: 'Czynnik', kind: 'text' },
        { key: 'chargeKg', label: 'Ładunek kg', kind: 'number' },
        { key: 'gwp', label: 'GWP', kind: 'number' },
        { key: 'tCo2e', label: 't CO₂e', kind: 'number' },
        { key: 'hermetic', label: 'Hermetyczność', kind: 'boolean' },
      ],
    },
    {
      id: 'hvacr.device.ac',
      entity: 'device',
      label: 'Klimatyzacja',
      fields: [
        { key: 'refrigerant', label: 'Czynnik', kind: 'text' },
        { key: 'chargeKg', label: 'Ładunek kg', kind: 'number' },
        { key: 'gwp', label: 'GWP', kind: 'number' },
        { key: 'tCo2e', label: 't CO₂e', kind: 'number' },
      ],
    },
    {
      id: 'hvacr.device.heat_pump',
      entity: 'device',
      label: 'Pompa ciepła',
      fields: [
        { key: 'refrigerant', label: 'Czynnik', kind: 'text' },
        { key: 'chargeKg', label: 'Ładunek kg', kind: 'number' },
        { key: 'gwp', label: 'GWP', kind: 'number' },
        { key: 'tCo2e', label: 't CO₂e', kind: 'number' },
      ],
    },
    {
      id: 'hvacr.maintenance.leak_check',
      entity: 'maintenance',
      label: 'Kontrola szczelności',
      fields: [
        { key: 'tCo2e', label: 't CO₂e', kind: 'number' },
        { key: 'leakDetection', label: 'System wykrywania wycieków', kind: 'boolean' },
      ],
    },
    {
      id: 'hvacr.catalog.refrigerant',
      entity: 'catalog_item',
      label: 'Czynnik chłodniczy',
      fields: [
        { key: 'grade', label: 'Świeży / regenerowany', kind: 'text' },
        { key: 'gwp', label: 'GWP', kind: 'number' },
      ],
    },
  ],
  sections: [
    {
      id: 'hvacr.device.fgas',
      target: 'device',
      after: 'core.header',
      label: 'Czynnik i F-gaz',
      fields: ['refrigerant', 'chargeKg', 'gwp', 'tCo2e', 'hermetic', 'leakDetection'],
    },
    {
      id: 'hvacr.customer.fgas',
      target: 'customer',
      label: 'F-gaz',
      fields: ['fgasHistory'],
    },
    {
      id: 'hvacr.stock.refrigerant',
      target: 'stock_item',
      label: 'Czynnik',
      fields: ['refrigerantClass', 'gwp', 'grade', 'container'],
    },
    {
      id: 'hvacr.user.fgas_cert',
      target: 'user',
      label: 'Certyfikat F-gaz',
      fields: ['fgasCertificate'],
    },
  ],
  columns: [
    {
      id: 'hvacr.objects.tco2e',
      collection: 'objects',
      key: 'tCo2e',
      label: 't CO₂e',
    },
    {
      id: 'hvacr.maintenance.fgas',
      collection: 'maintenance',
      key: 'fgas',
      label: 'F-gaz',
    },
  ],
  rules: [
    {
      id: 'hvacr.rule.gwp_fresh_cap',
      kind: 'validation',
      label: 'Zakaz świeżego czynnika GWP > 2500 w serwisie',
      code: 'hvacr.gwp_fresh_gt_2500',
    },
    {
      id: 'hvacr.rule.gwp_reclaimed_until_2029',
      kind: 'validation',
      label: 'Regenerowany czynnik GWP > 2500 dozwolony do 2029',
      code: 'hvacr.gwp_reclaimed_until_2029',
    },
    {
      id: 'hvacr.rule.leak_interval',
      kind: 'schedule',
      label: 'Częstotliwość kontroli szczelności z t CO₂e',
      code: 'hvacr.leak_check_interval',
    },
  ],
  templates: [
    { id: 'hvacr.protocol.leak_check', kind: 'protocol', label: 'Kontrola szczelności' },
    { id: 'hvacr.protocol.pressures', kind: 'protocol', label: 'Pomiar ciśnień' },
    { id: 'hvacr.protocol.heat_pump_start', kind: 'protocol', label: 'Uruchomienie pompy ciepła' },
    { id: 'hvacr.protocol.vrv_handover', kind: 'protocol', label: 'Odbiór VRV' },
  ],
  widgets: [
    { id: 'hvacr.widget.overdue_checks', surface: 'my_day', label: 'Kontrole po terminie' },
    { id: 'hvacr.widget.van_refrigerant', surface: 'my_day', label: 'Czynnik w pojazdach' },
    { id: 'hvacr.widget.fgas_report', surface: 'reports', label: 'F-gaz / CRO' },
  ],
  dictionary: [
    { key: 'refrigerant', term: 'Czynnik' },
    { key: 'charge', term: 'Ładunek' },
    { key: 'tCo2e', term: 't CO₂e' },
    { key: 'cro', term: 'CRO' },
    { key: 'fgas', term: 'F-gaz' },
    { key: 'leakCheck', term: 'Kontrola szczelności' },
    { key: 'vehicle', term: 'Pojazd' },
    { key: 'vehicles', term: 'Pojazdy' },
  ],
  permissions: [
    {
      id: 'hvacr.perm.fgas_section',
      label: 'Sekcja F-gaz',
      fieldOrSection: 'hvacr.device.fgas',
    },
    {
      id: 'hvacr.perm.charge_locked',
      label: 'Ładunek (tylko dokument)',
      fieldOrSection: 'chargeKg',
    },
  ],
};
