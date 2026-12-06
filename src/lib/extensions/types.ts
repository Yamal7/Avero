/** M0.5: typy punktów rozszerzeń. Rdzeń nie importuje pakietów — tylko te typy. */

export type ExtensionKind =
  | 'recordTypes'
  | 'sections'
  | 'columns'
  | 'rules'
  | 'templates'
  | 'widgets'
  | 'dictionary'
  | 'permissions';

export type ExtensionPackageId = 'hvacr';

export type ExtensionRecordType = {
  id: string;
  entity: 'device' | 'maintenance' | 'catalog_item';
  label: string;
  fields: readonly { key: string; label: string; kind: 'text' | 'number' | 'boolean' }[];
};

export type ExtensionSection = {
  id: string;
  target: 'device' | 'customer' | 'maintenance' | 'stock_item' | 'user' | 'company';
  after?: string;
  label: string;
  fields: readonly string[];
};

export type ExtensionColumn = {
  id: string;
  collection: string;
  key: string;
  label: string;
};

export type ExtensionRule = {
  id: string;
  kind: 'validation' | 'schedule' | 'permission';
  label: string;
  /** Stabilny kod reguły — egzekucja w SQL/RPC sprawdza obecność w aktywnym rejestrze. */
  code: string;
};

export type ExtensionTemplate = {
  id: string;
  kind: 'protocol' | 'document' | 'project_stage';
  label: string;
};

export type ExtensionWidget = {
  id: string;
  surface: 'my_day' | 'reports';
  label: string;
};

export type ExtensionDictionaryEntry = {
  key: string;
  term: string;
};

export type ExtensionPermission = {
  id: string;
  label: string;
  fieldOrSection: string;
};

export type ExtensionPackageManifest = {
  id: ExtensionPackageId;
  name: string;
  version: string;
  /** Moduły rdzenia wymagane przy włączonym pakiecie (LAYERS.md). */
  requiresCoreModules: readonly string[];
  /** Pakiet z obowiązkami prawnymi — wyłączenie wymaga confirm. */
  legalObligations: boolean;
  recordTypes: readonly ExtensionRecordType[];
  sections: readonly ExtensionSection[];
  columns: readonly ExtensionColumn[];
  rules: readonly ExtensionRule[];
  templates: readonly ExtensionTemplate[];
  widgets: readonly ExtensionWidget[];
  dictionary: readonly ExtensionDictionaryEntry[];
  permissions: readonly ExtensionPermission[];
};

export type ResolvedExtensions = {
  packages: readonly { id: ExtensionPackageId; name: string; version: string; enabled: boolean; legalObligations: boolean }[];
  recordTypes: readonly ExtensionRecordType[];
  sections: readonly ExtensionSection[];
  columns: readonly ExtensionColumn[];
  rules: readonly ExtensionRule[];
  templates: readonly ExtensionTemplate[];
  widgets: readonly ExtensionWidget[];
  dictionary: Readonly<Record<string, string>>;
  permissions: readonly ExtensionPermission[];
};

export function emptyResolvedExtensions(
  packages: ResolvedExtensions['packages'] = [],
): ResolvedExtensions {
  return {
    packages,
    recordTypes: [],
    sections: [],
    columns: [],
    rules: [],
    templates: [],
    widgets: [],
    dictionary: {},
    permissions: [],
  };
}
