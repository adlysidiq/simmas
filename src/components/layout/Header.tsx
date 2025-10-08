// components/layout/header/Header.tsx
import { cookies } from 'next/headers'
import { jwtVerify } from 'jose'
import { redirect } from 'next/navigation'
import HeaderClient from './HeaderClient'

async function getUserData() {
  const cookieStore = await cookies()
  const token = cookieStore.get('accessToken')?.value

  if (!token) {
    redirect('/login')
  }

  try {
    const secret = process.env.JWT_SECRET
    if (!secret) {
      console.error('JWT secret not found')
      redirect('/login')
    }

    const secretKey = new TextEncoder().encode(secret)
    const { payload } = await jwtVerify(token, secretKey)
    
    return {
      name: payload.name as string,
      role: payload.role as string,
      email: payload.email as string,
      id: payload.id as string
    }
  } catch (error) {
    console.error('Error verifying token:', error)
    redirect('/login')
  }
}

export default async function Header() {
  const user = await getUserData()
  return <HeaderClient user={user} />
}