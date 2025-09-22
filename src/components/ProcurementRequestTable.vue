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
					<td>{{ row.commodity_group }}</td>
					<td class="numeric">{{ formatCurrency(row.total_cost) }}</td>
					<td>{{ row.department }}</td>
				</tr>
			</tbody>
		</table>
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
			// Fallback mock data until props are wired in
			mockData: [
				{
					id: 1,
					requestor_name: 'Alice Johnson',
					title: 'Laptop Purchase',
					vendor_name: 'TechWorld Inc.',
					vat_id: 'DE123456789',
					commodity_group: 'IT Equipment',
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
					total_cost: 499.5,
					department: 'IT',
				},
			],
		};
	},
	computed: {
		rows() {
			return this.items && this.items.length ? this.items : this.mockData;
		},
	},
	methods: {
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
