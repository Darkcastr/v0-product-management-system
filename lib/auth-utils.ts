import { createClient } from '@/lib/supabase/server'

export async function getUserWithRights() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  // Get user profile to access user_id
  const { data: profile } = await supabase
    .from('profiles')
    .select('user_id')
    .eq('id', user.id)
    .single()

  if (!profile?.user_id) return { user, rights: [] }

  // Get user's module rights
  const { data: rights } = await supabase
    .from('usermodule_rights')
    .select('moduleid, rightid')
    .eq('userid', profile.user_id)

  return {
    user,
    userId: profile.user_id,
    rights: rights || [],
  }
}

export async function hasModuleAccess(moduleName: string) {
  const userWithRights = await getUserWithRights()
  if (!userWithRights) return false

  return userWithRights.rights.some((r) => r.moduleid === moduleName)
}

export async function hasRight(moduleName: string, rightName: string) {
  const userWithRights = await getUserWithRights()
  if (!userWithRights) return false

  return userWithRights.rights.some(
    (r) => r.moduleid === moduleName && r.rightid === rightName
  )
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
}
