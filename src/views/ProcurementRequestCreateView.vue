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

const selectedFile = ref(null);

function handleFileChange(event) {
  selectedFile.value = event.target.files[0];
}

async function autofillFromPDF() {
  if (!selectedFile.value) {
    alert('Please select a PDF file first.');
    return;
  }
  // Send PDF to backend for extraction
  const formData = new FormData();
  formData.append('file', selectedFile.value);

  try {
    const response = await fetch('http://localhost:8000/extract-pdf', {
      method: 'POST',
      body: formData,
    });
    if (!response.ok) throw new Error('Failed to extract PDF');
    const data = await response.json();
    // Fill form fields with extracted data
    requestor_name.value = data.requestor_name || '';
    title.value = data.title || '';
    vendor_name.value = data.vendor_name || '';
    vat_id.value = data.vat_id || '';
    commodity_group.value = data.commodity_group || '';
    department.value = data.department || '';
    order_lines.value = Array.isArray(data.order_lines) && data.order_lines.length
      ? data.order_lines.map(line => ({
          position_description: line.position_description || '',
          unit_price: line.unit_price || 0,
          amount: line.amount || 1,
          unit: line.unit || '',
          total_price: line.total_price || 0,
        }))
      : [{
          position_description: '',
          unit_price: 0,
          amount: 1,
          unit: '',
          total_price: 0,
        }];
  } catch (err) {
    alert(err.message);
  }
}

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
    status: 'Open',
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
  }
}
</script>

<template>
  <main class="container py-4">
    <h1 class="mb-4">Create Procurement Request</h1>
    <form @submit.prevent="handleSubmit" class="needs-validation" novalidate>
      <!-- PDF Upload and Auto-Fill -->
      <div class="mb-3">
        <label class="form-label">Select PDF to Auto-Fill</label>
        <input type="file" accept="application/pdf" @change="handleFileChange" class="form-control" />
        <button type="button" @click="autofillFromPDF" class="btn btn-outline-secondary mt-2">
          <i class="bi bi-file-earmark-pdf"></i> Auto-Fill from PDF
        </button>
      </div>
      <div class="row mb-3">
        <div class="col-md-6 mb-3">
          <label class="form-label">Requestor Name</label>
          <input v-model="requestor_name" required class="form-control" />
        </div>
        <div class="col-md-6 mb-3">
          <label class="form-label">Department</label>
          <input v-model="department" required class="form-control" />
        </div>
      </div>
      <div class="row mb-3">
        <div class="col-md-6 mb-3">
          <label class="form-label">Title/Short Description</label>
          <input v-model="title" required class="form-control" />
        </div>
        <div class="col-md-6 mb-3">
          <label class="form-label">Commodity Group</label>
          <input v-model="commodity_group" required class="form-control" />
        </div>
      </div>
      <div class="row mb-3">
        <div class="col-md-6 mb-3">
          <label class="form-label">Vendor Name</label>
          <input v-model="vendor_name" required class="form-control" />
        </div>
        <div class="col-md-6 mb-3">
          <label class="form-label">VAT ID</label>
          <input v-model="vat_id" required class="form-control" />
        </div>
      </div>
      <h2 class="mt-4">Order Lines</h2>
      <table class="table table-bordered align-middle">
        <thead class="table-light">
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
              <input v-model="line.position_description" required class="form-control" />
            </td>
            <td>
              <input type="number" v-model.number="line.unit_price" min="0" step="any" required class="form-control" @input="updateTotalPrice(line)" />
            </td>
            <td>
              <input type="number" v-model.number="line.amount" min="1" required class="form-control" @input="updateTotalPrice(line)" />
            </td>
            <td>
              <input v-model="line.unit" required class="form-control" />
            </td>
            <td>
              <input type="text" :value="line.total_price.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })" readonly class="form-control-plaintext" />
            </td>
            <td>
              <button type="button" @click="removeOrderLine(idx)" :disabled="order_lines.length === 1" class="btn btn-outline-danger btn-sm">Remove</button>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="mb-3">
        <button type="button" @click="addOrderLine" class="btn btn-outline-primary">Add Order Line</button>
      </div>
      <div class="mb-4">
        <strong>Total Cost:</strong>
        <span class="ms-2">{{ totalCost().toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) }}</span>
      </div>
      <button type="submit" class="btn btn-success">Create Request</button>
    </form>
  </main>
</template>