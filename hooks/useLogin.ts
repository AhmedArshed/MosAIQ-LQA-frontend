
// Deprecated: This file is no longer used in the current version of the app.
// Use the new hooks and services structure instead.
import { useAppDispatch } from '@/store/hooks'
import { loginSuccess } from '@/store/features/auth/authSlice'
import { login as loginApi } from '@/services/authService'

export function useLogin() {
  const dispatch = useAppDispatch()

  return async (email: string, password: string) => {
    const data = await loginApi(email, password)

    // console.debug('useLogin: data:', data)
    dispatch(loginSuccess({
      token: data.access,
      user: { email: "" }
    }))
    // localStorage.setItem('token', data.access)
    // localStorage.setItem('user_email', data.user.email)
    return data
  }
}
