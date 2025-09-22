<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';

const router = useRouter();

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

async function handleSubmit() {
  const request = {
    requestor_name: requestor_name.value,
    title: title.value,
    vendor_name: vendor_name.value,
    vat_id: vat_id.value,
    commodity_group: commodity_group.value,
    department: department.value,
    order_lines: order_lines.value,
    total_cost: totalCost(),
    status: 'Open', // or allow selection if needed
  };
  try {
    const response = await fetch('http://localhost:8000/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request),
    });
    if (!response.ok) throw new Error('Failed to create request');
    const data = await response.json();
    router.push({ name: 'DetailView', params: { id: data.id } });
  } catch (err) {
    console.error(err);
    // Optionally show error to user
  }
}
</script>

<template>
  <main>
    <h1>Create Procurement Request</h1>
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
      <button type="submit">Create Request</button>
    </form>
  </main>
</template>