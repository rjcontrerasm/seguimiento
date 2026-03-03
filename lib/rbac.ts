export function canEdit(role?: string) {
  return role === 'ADMIN' || role === 'OPERACIONES';
}

export function isAdmin(role?: string) {
  return role === 'ADMIN';
}
