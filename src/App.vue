<script setup>
import { RouterLink, RouterView } from 'vue-router'
import { ref } from 'vue';

const navCollapsed = ref(true);
function toggleNav() {
  navCollapsed.value = !navCollapsed.value;
}
</script>

<template>
  <nav class="navbar navbar-expand-lg navbar-light bg-light mb-4">
    <div class="container-fluid">
      <a class="navbar-brand" href="#">askLio</a>
      <button class="navbar-toggler" type="button" @click="toggleNav" aria-controls="navbarNav" aria-expanded="!navCollapsed" aria-label="Toggle navigation">
        <span class="navbar-toggler-icon"></span>
      </button>
      <div :class="['collapse', 'navbar-collapse', { show: !navCollapsed }]" id="navbarNav">
        <ul class="navbar-nav me-auto mb-2 mb-lg-0">
          <li class="nav-item">
            <RouterLink to="/" class="nav-link">Home</RouterLink>
          </li>
          <li class="nav-item">
            <RouterLink to="/create" class="nav-link">Create Request</RouterLink>
          </li>
        </ul>
      </div>
    </div>
  </nav>
  <RouterView />
</template>
