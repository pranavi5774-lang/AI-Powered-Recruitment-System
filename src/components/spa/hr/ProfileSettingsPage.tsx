'use client'

import * as React from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { KeyRound, Save, UserRound } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { z } from 'zod'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { PageHeader } from '@/components/spa/shared/PageHeader'
import { PasswordInput } from '@/components/spa/auth/PasswordInput'
import { post, patch, setToken } from '@/lib/api-client'
import { useAuthStore, type AuthUser } from '@/lib/store'

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Enter at least 2 characters').max(80),
  phone: z.string().trim().max(24, 'Phone number is too long').optional(),
})

const passwordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password').max(72),
    newPassword: z.string().min(8, 'Use at least 8 characters').max(72),
    confirmPassword: z.string(),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })

type ProfileValues = z.infer<typeof profileSchema>
type PasswordValues = z.infer<typeof passwordSchema>

export function ProfileSettingsPage() {
  const user = useAuthStore((state) => state.user)
  const [savingProfile, setSavingProfile] = React.useState(false)
  const [changingPassword, setChangingPassword] = React.useState(false)

  const profileForm = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user?.name ?? '', phone: user?.phone ?? '' },
  })
  const resetProfile = profileForm.reset
  const passwordForm = useForm<PasswordValues>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  })

  React.useEffect(() => {
    resetProfile({ name: user?.name ?? '', phone: user?.phone ?? '' })
  }, [resetProfile, user])

  const saveProfile = async (values: ProfileValues) => {
    setSavingProfile(true)
    try {
      const result = await patch<{ user: AuthUser; token: string }>('/api/auth/me', {
        name: values.name,
        phone: values.phone || '',
      })
      setToken(result.token)
      useAuthStore.setState({ user: result.user, status: 'authed' })
      toast.success('Profile updated.')
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not update your profile.')
    } finally {
      setSavingProfile(false)
    }
  }

  const changePassword = async (values: PasswordValues) => {
    setChangingPassword(true)
    try {
      const result = await post<{ message: string }>('/api/auth/password', {
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      })
      passwordForm.reset()
      toast.success(result.message)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not change your password.')
    } finally {
      setChangingPassword(false)
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Profile & Security"
        description="Manage your HR account details and password. Use the account menu to log out."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <UserRound className="size-4 text-primary" aria-hidden="true" />
              HR profile
            </CardTitle>
            <CardDescription>Update your name and contact number. Your email and role are managed by an administrator.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={profileForm.handleSubmit(saveProfile)} className="space-y-4" noValidate>
              <div className="space-y-2">
                <Label htmlFor="hr-profile-name">Full name</Label>
                <Input id="hr-profile-name" autoComplete="name" aria-invalid={!!profileForm.formState.errors.name} {...profileForm.register('name')} />
                {profileForm.formState.errors.name ? (
                  <p className="text-xs text-destructive" role="alert">{profileForm.formState.errors.name.message}</p>
                ) : null}
              </div>

              <div className="space-y-2">
                <Label htmlFor="hr-profile-email">Email</Label>
                <Input id="hr-profile-email" type="email" value={user?.email ?? ''} readOnly aria-readonly="true" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="hr-profile-phone">Phone</Label>
                <Input id="hr-profile-phone" type="tel" autoComplete="tel" aria-invalid={!!profileForm.formState.errors.phone} {...profileForm.register('phone')} />
                {profileForm.formState.errors.phone ? (
                  <p className="text-xs text-destructive" role="alert">{profileForm.formState.errors.phone.message}</p>
                ) : null}
              </div>

              <div className="flex items-center justify-between gap-3">
                <Badge variant="secondary">{user?.role ?? 'HR'}</Badge>
                <Button type="submit" className="min-h-10 gap-2" disabled={savingProfile}>
                  <Save className="size-4" aria-hidden="true" />
                  {savingProfile ? 'Saving…' : 'Save profile'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <KeyRound className="size-4 text-primary" aria-hidden="true" />
              Change password
            </CardTitle>
            <CardDescription>Confirm your current password before choosing a new one (at least 8 characters).</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={passwordForm.handleSubmit(changePassword)} className="space-y-4" noValidate>
              {([
                ['currentPassword', 'Current password', 'current-password'],
                ['newPassword', 'New password', 'new-password'],
                ['confirmPassword', 'Confirm new password', 'new-password'],
              ] as const).map(([field, label, autoComplete]) => {
                const error = passwordForm.formState.errors[field]
                return (
                  <div key={field} className="space-y-2">
                    <Label htmlFor={`hr-${field}`}>{label}</Label>
                    <PasswordInput
                      id={`hr-${field}`}
                      autoComplete={autoComplete}
                      aria-invalid={!!error}
                      {...passwordForm.register(field)}
                    />
                    {error ? <p className="text-xs text-destructive" role="alert">{error.message}</p> : null}
                  </div>
                )
              })}

              <Button type="submit" className="min-h-10 gap-2" disabled={changingPassword}>
                <KeyRound className="size-4" aria-hidden="true" />
                {changingPassword ? 'Changing…' : 'Change password'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
