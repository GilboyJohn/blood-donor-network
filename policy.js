export const baseRole = 'donor'
export const staffRole = 'coordinator'
export const scopedRoles = [staffRole]
export const site = 'blood'
export const locations = (state) =>
  state.facilities.map(({ id, name }) => ({ id, name }))
