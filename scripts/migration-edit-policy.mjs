// Czy wolno edytować plik migracji. onMain: true (jest na main), false (tylko na gałęzi), 'unknown'.

export function shouldBlockMigration({ exists, onMain }) {
  if (onMain === true) return true;
  if (onMain === 'unknown' && exists) return true;
  return false;
}
