<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
    <nav>
      <RouterLink to="/">Home</RouterLink>
      <RouterLink to="/create">Create Request</RouterLink>
    </nav>
  <RouterView />
</template>
