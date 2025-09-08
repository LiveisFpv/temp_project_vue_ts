<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuth } from '@/composables/useAuth'

const router = useRouter()
const { register } = useAuth()

const form = ref({
  email: '',
  first_name: '',
  last_name: '',
  password: '',
})
const loading = ref(false)
const error = ref<string | null>(null)
const success = ref<string | null>(null)

async function onSubmit() {
  error.value = null
  success.value = null
  loading.value = true
  try {
    await register({ ...form.value })
    success.value = 'Account created. Please check your email to confirm.'
    // Optionally go to login page after a short delay
    setTimeout(() => router.push({ name: 'auth' }), 1200)
  } catch (e: any) {
    error.value = e?.message || 'Registration failed'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <section class="auth">
    <h1>Create Account</h1>
    <form @submit.prevent="onSubmit" class="card">
      <label>
        <span>Email</span>
        <input v-model.trim="form.email" type="email" autocomplete="email" required />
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
        <span>Password</span>
        <input v-model="form.password" type="password" autocomplete="new-password" required />
      </label>
      <button :disabled="loading" type="submit">{{ loading ? 'Creating…' : 'Register' }}</button>
      <p v-if="error" class="error">{{ error }}</p>
      <p v-if="success" class="success">{{ success }}</p>
    </form>

    <p class="hint">
      Already have an account?
      <router-link :to="{ name: 'auth' }">Sign in</router-link>
    </p>
  </section>
</template>

<style scoped>
.auth {
  max-width: 520px;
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
.error {
  color: #c62828;
}
.success {
  color: #2e7d32;
}
.hint {
  text-align: center;
}
</style>
