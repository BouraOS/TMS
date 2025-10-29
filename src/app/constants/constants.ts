// Modal Actions
export const ModalActions = {
  Close: 'Close',
  Add: 'Add',
  Edit: 'Edit',
  View: 'View',
  Delete: 'Delete',
  Assign: 'Assign',
} as const;

export type ModalActionType = keyof typeof ModalActions;

// Status
export const StatusEnum = {
  ENABLED: 'ENABLED',
  DISABLED: 'DISABLED',
} as const;

export type StatusEnumType = keyof typeof StatusEnum;

export type StatusOptionType = {
  label: string;
  value: StatusEnumType;
};

export const statusOptions: StatusOptionType[] = [
  { label: 'active', value: 'ENABLED' },
  { label: 'inactive', value: 'DISABLED' },
];

// Type Project
export const TypeProjectEnum = {
  INTERN_PROJECT: 'INTERN_PROJECT',
  EXTERNAL_PROJECT: 'EXTERNAL_PROJECT',
} as const;

export type TypeProjectEnumType = keyof typeof TypeProjectEnum;

export type TypeProjectOptionType = {
  label: string;
  value: TypeProjectEnumType;
};

export const typeProjectOptions: TypeProjectOptionType[] = [
  { label: 'Projet interne', value: 'INTERN_PROJECT' },
  { label: 'Projet externe', value: 'EXTERNAL_PROJECT' },
];

//  Roles
export const RoleEnum = {
  ADMIN: 'ADMIN',
  MANAGER: 'MANAGER',
  DEVELOPER: 'DEVELOPER',
} as const;

export type RoleEnumType = keyof typeof RoleEnum;

export type RoleOptionType = {
  label: string;
  value: RoleEnumType;
};

export const roleOptions: RoleOptionType[] = [
  { label: 'admin', value: 'ADMIN' },
  { label: 'manager', value: 'MANAGER' },
  { label: 'développeur', value: 'DEVELOPER' },
];
export type TypeOptionType = {
  label: string;
  value: string;
};

export const typeOptions: TypeOptionType[] = [
  { label: 'Projets', value: 'PROJECTS' },
  { label: 'Clients', value: 'CLIENTS' },
];

export const backgroundColors = [
  '--sky-400',
  '--emerald-400',
  '--red-400',
  '--indigo-300',
  '--blue-400',
  '--purple-400',
  '--teal-400',
  '--green-400',
  '--yellow-400',
  '--pink-400',
  '--cyan-400',
  '--orange-400',
  '--blue-300',
];

export const hoverColors: { [key: string]: string } = {
  '--sky-400': '--sky-300',
  '--emerald-400': '--emerald-300',
  '--red-400': '--red-300',
  '--indigo-300': '--indigo-200',
  '--blue-400': '--blue-300',
  '--purple-400': '--purple-300',
  '--teal-400': '--teal-300',
  '--green-400': '--green-300',
  '--yellow-400': '--yellow-300',
  '--pink-400': '--pink-300',
  '--cyan-400': '--cyan-300',
  '--orange-400': '--orange-300',
  '--blue-300': '--blue-200',
};
