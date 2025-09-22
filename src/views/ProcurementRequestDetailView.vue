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
  <main v-if="loading">
    <p>Loading...</p>
  </main>
  <main v-else-if="error">
    <h1>Error</h1>
    <p>{{ error }}</p>
  </main>
  <main v-else-if="request">
    <h1>{{ request.title }}</h1>
    <ul>
      <li><strong>Requestor:</strong> {{ request.requestor_name }}</li>
      <li><strong>Vendor:</strong> {{ request.vendor_name }}</li>
      <li><strong>VAT ID:</strong> {{ request.vat_id }}</li>
      <li><strong>Commodity Group:</strong> {{ request.commodity_group }}</li>
      <li><strong>Department:</strong> {{ request.department }}</li>
      <li><strong>Status:</strong> {{ request.status }}</li>
      <li><strong>Total Cost:</strong> {{ formatCurrency(request.total_cost) }}</li>
    </ul>
    <h2>Order Lines</h2>
    <table v-if="request.order_lines.length" class="table table-bordered">
      <thead>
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
          <td>{{ formatCurrency(line.unit_price) }}</td>
          <td>{{ line.amount }}</td>
          <td>{{ line.unit }}</td>
          <td>{{ formatCurrency(line.total_price) }}</td>
        </tr>
      </tbody>
    </table>
    <div v-else>
      <em>No order lines available.</em>
    </div>
    <RouterLink :to="{ name: 'UpdateRequest', params: { id: request.id } }" class="btn btn-primary mt-3">
      Edit Request
    </RouterLink>
    <button @click="handleDelete" class="btn btn-danger mt-3">Delete Request</button>
  </main>
  <main v-else>
    <h1>Request not found</h1>
  </main>
</template>
