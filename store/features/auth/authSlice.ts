import { createSlice, PayloadAction } from '@reduxjs/toolkit'

interface AuthState {
  isAuthenticated: boolean
  token: string | null
  user: { email: string , role: string } | null
  refreshToken: string | null
}

const initialState: AuthState = {
  isAuthenticated: false,
  token: null,
  user: null,
  refreshToken: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginSuccess(state, action: PayloadAction<{ token: string; user: { email: string; role: string }; refreshToken: string }>) {
      state.token = action.payload.token
      state.user = action.payload.user
      state.isAuthenticated = true
      state.refreshToken = action.payload.refreshToken // Reset refresh token on login
    },
    logout(state) {
      state.token = null
      state.user = null
      state.isAuthenticated = false
      state.refreshToken = null // Reset refresh token on logout
    },
    hydrateAuth(state) {
      const token = localStorage.getItem('token')
      const email = localStorage.getItem('user_email')
      const role = localStorage.getItem('user_role')
      const refreshToken = localStorage.getItem('refresh_token')

      if (token && email && role) {
        state.token = token
        state.user = { email, role }
        state.isAuthenticated = true
        state.refreshToken = refreshToken
      }
    },
  },
})

export const { loginSuccess, logout, hydrateAuth } = authSlice.actions
export default authSlice.reducer
