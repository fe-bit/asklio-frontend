<script setup>
import { ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const requestId = route.params.id;
const request = ref(null);
const loading = ref(false);
const error = ref(null);

async function fetchRequest(id) {
  loading.value = true;
  error.value = null;
  try {
    const response = await fetch(`http://localhost:8000/requests/${id}`);
    if (!response.ok) throw new Error('Failed to fetch');
    request.value = await response.json();
  } catch (err) {
    error.value = err.message;
    request.value = null;
  } finally {
    loading.value = false;
  }
}

// Fetch when mounted and when ID changes
watch(
  () => route.params.id,
  (id) => {
    if (id) fetchRequest(id);
  },
  { immediate: true }
);

function formatCurrency(value) {
  const n = Number(value);
  if (Number.isNaN(n)) return value;
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: this.currency,
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
    }).format(n);
  } catch (e) {
    return n.toFixed(2);
  }
}

async function handleDelete() {
  if (!confirm('Are you sure you want to delete this request?')) return;
  try {
    const response = await fetch(`http://localhost:8000/requests/${request.value.id}`, {
      method: 'DELETE',
    });
    if (!response.ok) throw new Error('Failed to delete');
    router.push({ name: 'home' });
  } catch (err) {
    error.value = err.message;
  }
}
</script>

<template>
  <main class="container py-4">
    <div v-if="loading" class="text-center py-5">
      <div class="spinner-border text-primary" role="status"></div>
      <p class="mt-3">Loading...</p>
    </div>
    <div v-else-if="error" class="alert alert-danger">
      <h4 class="alert-heading">Error</h4>
      <p>{{ error }}</p>
    </div>
    <div v-else-if="request">
      <div class="card mb-4">
        <div class="card-header">
          <h1 class="card-title mb-0">{{ request.title }}</h1>
        </div>
        <div class="card-body">
          <table class="table table-bordered mb-3">
            <tbody>
              <tr>
                <th scope="row">Requestor</th>
                <td>{{ request.requestor_name }}</td>
              </tr>
              <tr>
                <th scope="row">Vendor</th>
                <td>{{ request.vendor_name }}</td>
              </tr>
              <tr>
                <th scope="row">VAT ID</th>
                <td>{{ request.vat_id }}</td>
              </tr>
              <tr>
                <th scope="row">Commodity Group</th>
                <td>{{ request.commodity_group.group }}</td>
              </tr>
              <tr>
                <th scope="row">Department</th>
                <td>{{ request.department }}</td>
              </tr>
              <tr>
                <th scope="row">Status</th>
                <td>
                  <span :class="{
                    'badge bg-success': request.status === 'Closed',
                    'badge bg-warning text-dark': request.status === 'In Progress',
                    'badge bg-primary': request.status === 'Open'
                  }">{{ request.status }}</span>
                </td>
              </tr>
              <tr>
                <th scope="row">Total Cost</th>
                <td>${{ formatCurrency(request.total_cost) }}</td>
              </tr>
            </tbody>
          </table>
          <div class="d-flex gap-2 mb-3">
            <RouterLink :to="{ name: 'UpdateRequest', params: { id: request.id } }" class="btn btn-primary">
              Edit Request
            </RouterLink>
            <button @click="handleDelete" class="btn btn-danger">Delete Request</button>
          </div>
        </div>
      </div>
      <div class="card">
        <div class="card-header">
          <h2 class="card-title mb-0">Order Lines</h2>
        </div>
        <div class="card-body p-0">
          <table v-if="request.order_lines.length" class="table table-bordered mb-0">
            <thead class="table-light">
              <tr>
                <th>Position Description</th>
                <th>Unit Price</th>
                <th>Amount</th>
                <th>Unit</th>
                <th>Total Price</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(line, idx) in request.order_lines" :key="idx">
                <td>{{ line.position_description }}</td>
                <td>${{ formatCurrency(line.unit_price) }}</td>
                <td>{{ line.amount }}</td>
                <td>{{ line.unit }}</td>
                <td>${{ formatCurrency(line.total_price) }}</td>
              </tr>
            </tbody>
          </table>
          <div v-else class="p-3">
            <em>No order lines available.</em>
          </div>
        </div>
      </div>
    </div>
    <div v-else>
      <h1>Request not found</h1>
    </div>
  </main>
</template>
