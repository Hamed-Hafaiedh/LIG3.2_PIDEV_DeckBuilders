import { useContext } from 'react'
import AuthContext from '../context/AuthContext'

export const useAuth = () => {
  const auth = useContext(AuthContext)

  if (!auth) {
    throw new Error('useAuth doit être utilisé à l’intérieur de <AuthProvider>')
  }

  return auth
}
