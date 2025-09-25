<template>
	<div class="procurement-request-table">
		<!-- Filter Controls -->
		<div class="row mb-3 mx-0">
			<div class="col-md-2">
				<label class="form-label">Status</label>
				<select v-model="filters.status" class="form-select">
					<option value="">All</option>
					<option value="Open">Open</option>
					<option value="In Progress">In Progress</option>
					<option value="Closed">Closed</option>
				</select>
			</div>
			<div class="col-md-2">
				<label class="form-label">Vendor</label>
				<select v-model="filters.vendor_name" class="form-select">
					<option value="">All</option>
					<option v-for="vendor in uniqueVendors" :key="vendor" :value="vendor">{{ vendor }}</option>
				</select>
			</div>
			<div class="col-md-2">
				<label class="form-label">Commodity Group</label>
				<select v-model="filters.commodity_group" class="form-select">
					<option value="">All</option>
					<option v-for="group in uniqueCommodityGroups" :key="group" :value="group">{{ group }}</option>
				</select>
			</div>
			<div class="col-md-2">
				<label class="form-label">Department</label>
				<select v-model="filters.department" class="form-select">
					<option value="">All</option>
					<option v-for="dept in uniqueDepartments" :key="dept" :value="dept">{{ dept }}</option>
				</select>
			</div>
			<div class="col-md-2">
				<label class="form-label">Title</label>
				<input v-model="filters.title" class="form-control" placeholder="Contains..." />
			</div>
			<div class="col-md-2">
				<label class="form-label">VAT ID</label>
				<input v-model="filters.vat_id" class="form-control" placeholder="Contains..." />
			</div>
		</div>
		<table class="table table-hover">
			<thead>
				<tr>
					<th>Title</th>
					<th>Vendor</th>
					<th>VAT ID</th>
					<th>Commodity Group</th>
					<th class="numeric">Total Cost</th>
					<th>Department</th>
					<th>Status</th>
				</tr>
			</thead>
			<tbody>
				<tr
					v-for="(row, idx) in filteredRows"
					:key="row.id || idx"
					@click="goToDetail(row.id)"
					style="cursor:pointer"
				>
					<td>{{ row.title }}</td>
					<td>{{ row.vendor_name }}</td>
					<td>{{ row.vat_id }}</td>
					<td>{{ row.commodity_group.group }}</td>
					<td class="numeric">{{ formatCurrency(row.total_cost) }}</td>
					<td>{{ row.department }}</td>
					<td>
						<span
							:class="{
								'badge bg-success': row.status === 'Closed',
								'badge bg-warning text-dark': row.status === 'In Progress',
								'badge bg-primary': row.status === 'Open'
							}"
						>
							{{ row.status }}
						</span>
					</td>
				</tr>
			</tbody>
		</table>
		<div v-if="loading" class="text-center py-4">
			<div class="spinner-border text-primary" role="status"></div>
		</div>
		<div v-if="error" class="alert alert-danger mt-3">{{ error }}</div>
	</div>
 </template>

<script>
export default {
	name: 'ProcurementRequestTable',
	props: {
		// Future: pass an array of ProcurementRequest items to render
		items: {
			type: Array,
			default: () => [],
		},
		// Optional formatting props
		currency: {
			type: String,
			default: 'USD',
		},
		locale: {
			type: String,
			default: undefined,
		},
	},
	data() {
		return {
			requests: [],
			loading: false,
			error: null,
			filters: {
				status: '',
				vendor_name: '',
				title: '',
				vat_id: '',
				commodity_group: '',
				department: '',
			},
		};
	},
	computed: {
		rows() {
			// Use fetched requests if available, otherwise fallback to props
			return this.requests.length ? this.requests : this.items;
		},
		uniqueVendors() {
			const vendors = this.rows.map(r => r.vendor_name).filter(Boolean);
			return [...new Set(vendors)];
		},
		uniqueCommodityGroups() {
			const groups = this.rows.map(r => r.commodity_group?.group || '').filter(Boolean);
			return [...new Set(groups)];
		},
		uniqueDepartments() {
			const depts = this.rows.map(r => r.department).filter(Boolean);
			return [...new Set(depts)];
		},
		filteredRows() {
			return this.rows.filter(row => {
				const statusMatch = !this.filters.status || row.status === this.filters.status;
				const vendorMatch = !this.filters.vendor_name || row.vendor_name === this.filters.vendor_name;
				const groupMatch = !this.filters.commodity_group || (row.commodity_group?.group === this.filters.commodity_group);
				const deptMatch = !this.filters.department || row.department === this.filters.department;
				const titleMatch = !this.filters.title || (row.title && row.title.toLowerCase().includes(this.filters.title.toLowerCase()));
				const vatMatch = !this.filters.vat_id || (row.vat_id && row.vat_id.toLowerCase().includes(this.filters.vat_id.toLowerCase()));
				return statusMatch && vendorMatch && groupMatch && deptMatch && titleMatch && vatMatch;
			});
		},
	},
	methods: {
		async fetchRequests() {
			this.loading = true;
			this.error = null;
			try {
				const response = await fetch('http://localhost:8000/requests');
				if (!response.ok) throw new Error('Failed to fetch');
				const data = await response.json();
				this.requests = data;
			} catch (err) {
				this.error = err.message;
			} finally {
				this.loading = false;
			}
		},
		formatCurrency(value) {
			const n = Number(value);
			if (Number.isNaN(n)) return value;
			try {
				return new Intl.NumberFormat(this.locale || undefined, {
					style: 'currency',
					currency: this.currency,
					maximumFractionDigits: 2,
					minimumFractionDigits: 2,
				}).format(n);
			} catch (e) {
				// Fallback if currency code is invalid
				return n.toFixed(2);
			}
		},
		goToDetail(id) {
			if (id) {
				this.$router.push({ name: 'DetailView', params: { id } });
			}
		},
	},
	mounted() {
		this.fetchRequests();
	},
};
</script>

<style scoped>
.procurement-request-table {
	margin: 2rem auto;
	max-width: 100%;
	overflow-x: auto;
}
table {
	width: 100%;
	border-collapse: collapse;
}
th, td {
	border: 1px solid #ddd;
	padding: 8px;
	text-align: left;
}
th {
	background-color: #f4f4f4;
}
.numeric {
	text-align: right;
	white-space: nowrap;
}
</style>
