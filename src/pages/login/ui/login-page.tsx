import { Lock, User } from 'lucide-react'
import { useState, type FormEvent } from 'react'

import { useLoginMutation } from '@/features/auth'
import { getApiErrorMessage } from '@/shared/lib'
import { Button, Card, CardContent, CardHeader, CardTitle, InputGroup, Logo } from '@/shared/ui'

export function LoginPage() {
  const [login, setLogin] = useState('')
  const [password, setPassword] = useState('')
  const [loginRequest, { isLoading, error }] = useLoginMutation()

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await loginRequest({ login, password })
  }

  const errorMessage = error
    ? getApiErrorMessage(error, 'Could not sign in. Check login and password.')
    : null

  return (
    <div className="flex min-h-svh flex-col items-center justify-center bg-background p-6">
      <Logo className="mb-8" size="md" />

      <Card className="w-full max-w-md border-border/60 shadow-card-lg">
        <CardHeader className="pb-2">
          <CardTitle>Sign in</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="mb-6 text-sm leading-relaxed text-muted-foreground">
            If you signed up by admin, paste login and password. To register,
            contact a service admin.
          </p>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label htmlFor="login" className="text-sm font-medium text-foreground">
                Login
              </label>
              <InputGroup
                id="login"
                autoComplete="username"
                placeholder="Login"
                value={login}
                onChange={(event) => setLogin(event.target.value)}
                leadingIcon={<User />}
                required
              />
            </div>
            <div className="space-y-2">
              <label htmlFor="password" className="text-sm font-medium text-foreground">
                Password
              </label>
              <InputGroup
                id="password"
                type="password"
                autoComplete="current-password"
                placeholder="Password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                leadingIcon={<Lock />}
                required
              />
            </div>
            {errorMessage && (
              <p className="text-sm text-destructive">{errorMessage}</p>
            )}
            <Button type="submit" className="mt-2 w-full" size="lg" disabled={isLoading}>
              {isLoading ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
