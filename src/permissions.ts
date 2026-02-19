export type Entity = 'user' | 'activity' | 'group' | 'role';
export type Crud = 'c' | 'r' | 'u' | 'd';

export type PermissionFlags = Partial<Record<Crud, boolean>>;
export type PermissionMap = Partial<Record<Entity, PermissionFlags>>;

export interface Role {
  id: string;
  name: string;
  permissions: PermissionMap;
}

export interface Group {
  id: string;
  name: string;
  roleIds: string[];
}

export const mergePermissions = (base: PermissionMap, incoming: PermissionMap): PermissionMap => {
  const result: PermissionMap = { ...base };
  Object.entries(incoming || {}).forEach(([entity, crudMap]) => {
    if (!crudMap) return;
    const current = result[entity as Entity] || {};
    result[entity as Entity] = { ...current, ...crudMap };
  });
  return result;
};

export const buildPermissionMap = (roles: Role[]): PermissionMap =>
  roles.reduce((acc, role) => mergePermissions(acc, role.permissions || {}), {});

export const getRolesForUser = (
  userRoleIds: string[] = [],
  userGroupIds: string[] = [],
  roles: Role[] = [],
  groups: Group[] = []
): Role[] => {
  const groupRoleIds = groups
    .filter(group => userGroupIds.includes(group.id))
    .flatMap(group => group.roleIds || []);

  const allRoleIds = new Set([...userRoleIds, ...groupRoleIds]);
  return roles.filter(role => allRoleIds.has(role.id));
};

export const can = (permissions: PermissionMap, entity: Entity, action: Crud) =>
  Boolean(permissions[entity]?.[action]);
