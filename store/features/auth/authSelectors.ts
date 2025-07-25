import { RootState } from '@/store'

export const selectIsAuthenticated = (state: RootState) => state.auth.isAuthenticated

export const selectAuthToken = (state: RootState) => state.auth.token
export const selectAuthState = (state: RootState) => ({
  isAuthenticated: state.auth.isAuthenticated,
  token: state.auth.token,
})