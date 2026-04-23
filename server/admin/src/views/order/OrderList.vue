<template>
  <div class="page-container">
    <div class="table-card">
      <div class="filter-bar">
        <el-input v-model="keyword" placeholder="搜索订单号/手机号" clearable style="width: 220px;" @keyup.enter="loadData" />
        <el-select v-model="statusFilter" placeholder="订单状态" clearable style="width: 130px;">
          <el-option label="待支付" :value="0" /><el-option label="已支付" :value="1" /><el-option label="已完成" :value="2" /><el-option label="已退款" :value="3" /><el-option label="已取消" :value="4" />
        </el-select>
        <el-button type="primary" @click="loadData">搜索</el-button>
      </div>

      <el-table :data="list" stripe v-loading="loading">
        <el-table-column prop="order_no" label="订单号" width="180" />
        <el-table-column label="用户" width="110">
          <template #default="{ row }">{{ row.user?.nickname || row.user?.phone || '-' }}</template>
        </el-table-column>
        <el-table-column label="影片" min-width="140">
          <template #default="{ row }">{{ row.movie?.title || '-' }}</template>
        </el-table-column>
        <el-table-column label="影院" min-width="140">
          <template #default="{ row }">{{ row.cinema?.name || '-' }}</template>
        </el-table-column>
        <el-table-column prop="show_time" label="场次" width="130">
          <template #default="{ row }">{{ row.schedule?.show_date }} {{ row.schedule?.show_time }}</template>
        </el-table-column>
        <el-table-column prop="seats_info" label="座位" width="120">
          <template #default="{ row }">{{ row.seats_info || '-' }}</template>
        </el-table-column>
        <el-table-column prop="total_amount" label="金额" width="80">
          <template #default="{ row }"><span style="color: #F977A6; font-weight: 600;">¥{{ row.total_amount }}</span></template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type || 'info'" size="small">{{ statusMap[row.status]?.label || '未知' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="下单时间" width="160" />
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-button link type="warning" size="small" @click="handleRefund(row.id)" v-if="row.status === 1 && adminStore.hasPermission('order:refund')">退款</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination v-model:current-page="page" v-model:page-size="pageSize" :total="total" :page-sizes="[10, 20, 50]" layout="total, sizes, prev, pager, next" @change="loadData" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getOrders, refundOrder } from '@/api'
import { useAdminStore } from '@/store/admin'

const adminStore = useAdminStore()
const loading = ref(false)
const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const keyword = ref('')
const statusFilter = ref(null)

const statusMap = { 0: { label: '待支付', type: 'warning' }, 1: { label: '已支付', type: 'success' }, 2: { label: '已完成', type: '' }, 3: { label: '已退款', type: 'danger' }, 4: { label: '已取消', type: 'info' } }

const loadData = async () => {
  loading.value = true
  try {
    const params = { page: page.value, pageSize: pageSize.value }
    if (keyword.value) params.keyword = keyword.value
    if (statusFilter.value !== null && statusFilter.value !== '') params.status = statusFilter.value
    const res = await getOrders(params)
    list.value = res.data.list || []
    total.value = res.data.total || 0
  } finally { loading.value = false }
}

const handleRefund = async (id) => {
  await ElMessageBox.confirm('确定对该订单进行退款？', '退款确认', { type: 'warning' })
  await refundOrder(id)
  ElMessage.success('退款成功')
  loadData()
}

onMounted(loadData)
</script>
