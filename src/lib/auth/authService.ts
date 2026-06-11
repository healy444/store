import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  User
} from 'firebase/auth'
import { doc, serverTimestamp, setDoc } from 'firebase/firestore'
import { firebaseAuth, firestore } from '../firebase/client'

export interface AuthUser {
  id: string
  email?: string
  fullName?: string | null
}

export interface LoginCredentials {
  email: string
  password: string
}

export interface RegisterCredentials {
  email: string
  password: string
  fullName: string
}

class AuthService {
  async login(credentials: LoginCredentials) {
    return signInWithEmailAndPassword(
      firebaseAuth,
      credentials.email,
      credentials.password
    )
  }

  async register(credentials: RegisterCredentials) {
    const userCredential = await createUserWithEmailAndPassword(
      firebaseAuth,
      credentials.email,
      credentials.password
    )

    await updateProfile(userCredential.user, {
      displayName: credentials.fullName
    })

    await setDoc(doc(firestore, 'profiles', userCredential.user.uid), {
      id: userCredential.user.uid,
      email: userCredential.user.email,
      full_name: credentials.fullName,
      role: 'user',
      status: 'active',
      created_at: serverTimestamp(),
      updated_at: serverTimestamp()
    }, { merge: true })

    return userCredential
  }

  async logout() {
    await signOut(firebaseAuth)
  }

  async getCurrentUser(): Promise<AuthUser | null> {
    return this.mapUser(firebaseAuth.currentUser)
  }

  async getSession() {
    return firebaseAuth.currentUser
  }

  onAuthStateChange(callback: (user: AuthUser | null) => void) {
    return onAuthStateChanged(firebaseAuth, (user) => {
      callback(this.mapUser(user))
    })
  }

  private mapUser(user: User | null): AuthUser | null {
    if (!user) return null
    return {
      id: user.uid,
      email: user.email || undefined,
      fullName: user.displayName
    }
  }
}

export const authService = new AuthService()
