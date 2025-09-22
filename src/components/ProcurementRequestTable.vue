<template>
	<div class="procurement-request-table">
		<table class="table table-hover">
			<thead>
				<tr>
					<th>Requestor</th>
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
					v-for="(row, idx) in rows"
					:key="row.id || idx"
					@click="goToDetail(row.id)"
					style="cursor:pointer"
				>
					<td>{{ row.requestor_name }}</td>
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
		};
	},
	computed: {
		rows() {
			// Use fetched requests if available, otherwise fallback to props
			return this.requests.length ? this.requests : this.items;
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
