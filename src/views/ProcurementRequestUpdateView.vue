<script setup>
import { ref, computed, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const requestId = route.params.id;

// Mock data for demonstration (replace with API call in production)
const mockRequests = [
  {
    id: 1,
    requestor_name: 'Alice Johnson',
    title: 'Laptop Purchase',
    vendor_name: 'TechWorld Inc.',
    vat_id: 'DE123456789',
    commodity_group: 'IT Equipment',
    department: 'Engineering',
    order_lines: [
      {
        position_description: 'Dell XPS 13',
        unit_price: 950,
        amount: 2,
        unit: 'pcs',
        total_price: 1900,
      },
    ],
    total_cost: 1900,
  },
  {
    id: 2,
    requestor_name: 'Bob Smith',
    title: 'Office Chairs',
    vendor_name: 'Comfort Seating',
    vat_id: 'GB987654321',
    commodity_group: 'Office Supplies',
    department: 'Facilities',
    order_lines: [
      {
        position_description: 'Ergonomic Chair',
        unit_price: 250,
        amount: 5,
        unit: 'pcs',
        total_price: 1250,
      },
    ],
    total_cost: 1250,
  },
];

const request = ref(null);

watch(
  () => requestId,
  () => {
    request.value = mockRequests.find(r => String(r.id) === String(requestId));
    if (request.value) {
      // Deep clone to avoid mutating mock data
      requestor_name.value = request.value.requestor_name;
      title.value = request.value.title;
      vendor_name.value = request.value.vendor_name;
      vat_id.value = request.value.vat_id;
      commodity_group.value = request.value.commodity_group;
      department.value = request.value.department;
      order_lines.value = request.value.order_lines.map(line => ({ ...line }));
    }
  },
  { immediate: true }
);

const requestor_name = ref('');
const title = ref('');
const vendor_name = ref('');
const vat_id = ref('');
const commodity_group = ref('');
const department = ref('');
const order_lines = ref([
  {
    position_description: '',
    unit_price: 0,
    amount: 1,
    unit: '',
    total_price: 0,
  },
]);

function addOrderLine() {
  order_lines.value.push({
    position_description: '',
    unit_price: 0,
    amount: 1,
    unit: '',
    total_price: 0,
  });
}

function removeOrderLine(idx) {
  if (order_lines.value.length > 1) {
    order_lines.value.splice(idx, 1);
  }
}

function updateTotalPrice(line) {
  line.total_price = Number(line.unit_price) * Number(line.amount);
}

function totalCost() {
  return order_lines.value.reduce((sum, line) => sum + Number(line.total_price), 0);
}

function handleSubmit() {
  const updatedRequest = {
    id: requestId,
    requestor_name: requestor_name.value,
    title: title.value,
    vendor_name: vendor_name.value,
    vat_id: vat_id.value,
    commodity_group: commodity_group.value,
    department: department.value,
    order_lines: order_lines.value,
    total_cost: totalCost(),
  };
  // Replace with API update call
  console.log('Updated request:', updatedRequest);
  router.push({ name: 'DetailView', params: { id: requestId } });
}
</script>

<template>
  <main v-if="request">
    <h1>Update Procurement Request</h1>
    <form @submit.prevent="handleSubmit">
      <div>
        <label>Requestor Name</label>
        <input v-model="requestor_name" required />
      </div>
      <div>
        <label>Title/Short Description</label>
        <input v-model="title" required />
      </div>
      <div>
        <label>Vendor Name</label>
        <input v-model="vendor_name" required />
      </div>
      <div>
        <label>VAT ID</label>
        <input v-model="vat_id" required />
      </div>
      <div>
        <label>Commodity Group</label>
        <input v-model="commodity_group" required />
      </div>
      <div>
        <label>Department</label>
        <input v-model="department" required />
      </div>
      <h2>Order Lines</h2>
      <table class="table table-bordered">
        <thead>
          <tr>
            <th>Position Description</th>
            <th>Unit Price</th>
            <th>Amount</th>
            <th>Unit</th>
            <th>Total Price</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(line, idx) in order_lines" :key="idx">
            <td>
              <input v-model="line.position_description" required />
            </td>
            <td>
              <input type="number" v-model.number="line.unit_price" min="0" required @input="updateTotalPrice(line)" />
            </td>
            <td>
              <input type="number" v-model.number="line.amount" min="1" required @input="updateTotalPrice(line)" />
            </td>
            <td>
              <input v-model="line.unit" required />
            </td>
            <td>
              <input type="number" :value="line.total_price" readonly />
            </td>
            <td>
              <button type="button" @click="removeOrderLine(idx)" :disabled="order_lines.length === 1">Remove</button>
            </td>
          </tr>
        </tbody>
      </table>
      <button type="button" @click="addOrderLine">Add Order Line</button>
      <div>
        <strong>Total Cost:</strong> {{ totalCost().toFixed(2) }}
      </div>
      <button type="submit">Update Request</button>
    </form>
  </main>
  <main v-else>
    <h1>Request not found</h1>
  </main>
</template>