<script setup>
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const requestId = route.params.id;

// OrderLine structure
/*
{
  position_description: string,
  unit_price: number,
  amount: number,
  unit: string,
  total_price: number
}
*/

// Mock data for demonstration
const mockRequests = [
  {
    id: 1,
    requestor_name: 'Alice Johnson',
    title: 'Laptop Purchase',
    vendor_name: 'TechWorld Inc.',
    vat_id: 'DE123456789',
    commodity_group: 'IT Equipment',
    order_lines: [
      {
        position_description: 'Dell XPS 13',
        unit_price: 950,
        amount: 2,
        unit: 'pcs',
        total_price: 1900,
      },
    ],
    total_cost: 1899.99,
    department: 'Engineering',
  },
  {
    id: 2,
    requestor_name: 'Bob Smith',
    title: 'Office Chairs',
    vendor_name: 'Comfort Seating',
    vat_id: 'GB987654321',
    commodity_group: 'Office Supplies',
    order_lines: [
      {
        position_description: 'Ergonomic Chair',
        unit_price: 250,
        amount: 5,
        unit: 'pcs',
        total_price: 1250,
      },
    ],
    total_cost: 1250.0,
    department: 'Facilities',
  },
  {
    id: 3,
    requestor_name: 'Carol Lee',
    title: 'Cloud Subscription',
    vendor_name: 'CloudCo',
    vat_id: 'US55-778899',
    commodity_group: 'Software',
    order_lines: [
      {
        position_description: 'Cloud Storage 1TB',
        unit_price: 99.9,
        amount: 5,
        unit: 'months',
        total_price: 499.5,
      },
    ],
    total_cost: 499.5,
    department: 'IT',
  },
];

const request = computed(() =>
  mockRequests.find(r => String(r.id) === String(requestId))
);

function formatCurrency(value) {
  const n = Number(value);
  if (Number.isNaN(n)) return value;
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: 2,
      minimumFractionDigits: 2,
    }).format(n);
  } catch {
    return n.toFixed(2);
  }
}
</script>

<template>
  <main v-if="request">
    <h1>{{ request.title }}</h1>
    <ul>
      <li><strong>Requestor:</strong> {{ request.requestor_name }}</li>
      <li><strong>Vendor:</strong> {{ request.vendor_name }}</li>
      <li><strong>VAT ID:</strong> {{ request.vat_id }}</li>
      <li><strong>Commodity Group:</strong> {{ request.commodity_group }}</li>
      <li><strong>Department:</strong> {{ request.department }}</li>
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
  </main>
  <main v-else>
    <h1>Request not found</h1>
  </main>
</template>
