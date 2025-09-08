<script setup lang="ts">
import { ref } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { useAuth } from '@/composables/useAuth'
import { getOAuthUrl } from '@/api/auth'

const router = useRouter()
const { login } = useAuth()
const route = useRoute()

const loginForm = ref({ login: '', password: '' })
const loading = ref(false)
const error = ref<string | null>(null)

async function onSubmit() {
  error.value = null
  loading.value = true
  try {
    await login({ ...loginForm.value })
    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : undefined
    router.push(redirect || { name: 'home' })
  } catch (e: any) {
    error.value = e?.message || 'Login failed'
  } finally {
    loading.value = false
  }
}

function startOAuth(provider: 'google' | 'yandex') {
  const url = getOAuthUrl(provider)
  window.location.href = url
}
</script>

<template>
  <section class="auth">
    <h1>Sign In</h1>
    <form @submit.prevent="onSubmit" class="card">
      <label>
        <span>Login</span>
        <input v-model.trim="loginForm.login" type="text" autocomplete="username" required />
      </label>
      <label>
        <span>Password</span>
        <input
          v-model="loginForm.password"
          type="password"
          autocomplete="current-password"
          required
        />
      </label>
      <button :disabled="loading" type="submit">{{ loading ? 'Signing in…' : 'Sign In' }}</button>
      <p v-if="error" class="error">{{ error }}</p>
    </form>

    <div class="oauth">
      <button class="google" @click="startOAuth('google')">Continue with Google</button>
      <button class="yandex" @click="startOAuth('yandex')">Continue with Yandex</button>
    </div>

    <p class="hint">
      Don’t have an account?
      <router-link :to="{ name: 'register' }">Register</router-link>
    </p>
  </section>
</template>

<style scoped>
.auth {
  max-width: 420px;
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
.oauth {
  display: flex;
  gap: 0.5rem;
  justify-content: space-between;
}
.oauth .google {
  background: #fff;
  border: 1px solid #dadce0;
}
.oauth .yandex {
  background: #ffcc00;
  border: 1px solid #e0b700;
}
.hint {
  text-align: center;
}
</style>
