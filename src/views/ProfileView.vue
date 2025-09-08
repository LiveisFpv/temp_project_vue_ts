<script setup lang="ts">
import { ref, watch } from 'vue'
import { useAuth } from '@/composables/useAuth'
import { API_BASE_URL } from '@/config'
import type { UserUpdateRequest, UserResponse } from '@/api/types'
import { fetchWithAuth } from '@/composables/useAuth'

const { user } = useAuth()

const form = ref<UserUpdateRequest>({})
const saving = ref(false)
const saved = ref<string | null>(null)
const error = ref<string | null>(null)

// Initialize form when user loads
watch(
  () => user.value,
  (u) => {
    if (!u) return
    form.value = {
      email: u.email,
      first_name: u.first_name,
      last_name: u.last_name,
      locale_type: u.locale_type,
    }
  },
  { immediate: true },
)

async function onSave() {
  error.value = null
  saved.value = null
  saving.value = true
  try {
    const resp = await fetchWithAuth(`${API_BASE_URL}/auth/update`, {
      method: 'PUT',
      body: JSON.stringify(form.value),
    })
    if (!resp.ok) {
      const payload = await resp.json().catch(() => ({}))
      throw new Error(payload?.error || resp.statusText)
    }
    const updated = (await resp.json()) as UserResponse
    // reflect updates locally
    user.value = updated
    saved.value = 'Profile updated'
  } catch (e: any) {
    error.value = e?.message || 'Update failed'
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <section class="profile" v-if="user">
    <h1>Profile</h1>

    <div class="badge">
      <strong>{{ user.first_name }} {{ user.last_name }}</strong>
      <span> • {{ user.email }}</span>
      <span v-if="user.email_confirmed" class="ok">Email confirmed</span>
      <span v-else class="warn">Email not confirmed</span>
    </div>

    <form class="card" @submit.prevent="onSave">
      <label>
        <span>Email</span>
        <input v-model.trim="form.email" type="email" required />
      </label>
      <label>
        <span>First name</span>
        <input v-model.trim="form.first_name" type="text" required />
      </label>
      <label>
        <span>Last name</span>
        <input v-model.trim="form.last_name" type="text" required />
      </label>
      <label>
        <span>Locale</span>
        <input v-model.trim="form.locale_type" type="text" placeholder="e.g. ru-RU" />
      </label>
      <label>
        <span>New password</span>
        <input v-model="form.password" type="password" autocomplete="new-password" />
      </label>

      <button :disabled="saving" type="submit">{{ saving ? 'Saving…' : 'Save changes' }}</button>
      <p v-if="error" class="error">{{ error }}</p>
      <p v-if="saved" class="success">{{ saved }}</p>
    </form>

    <div class="meta">
      <span>Roles: {{ (user.roles || []).join(', ') || '—' }}</span>
    </div>
  </section>

  <section v-else>
    <p>Loading profile…</p>
  </section>
</template>

<style scoped>
.profile {
  max-width: 640px;
  margin: 2rem auto;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}
.card {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
  padding: 1rem;
  border: 1px solid var(--color-border);
  border-radius: 8px;
}
label {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
input {
  padding: 0.5rem 0.75rem;
}
button {
  padding: 0.5rem 0.75rem;
}
.badge {
  display: flex;
  gap: 0.5rem;
  align-items: center;
}
.ok {
  color: #2e7d32;
}
.warn {
  color: #ef6c00;
}
.error {
  color: #c62828;
}
.success {
  color: #2e7d32;
}
.meta {
  opacity: 0.8;
}
</style>
