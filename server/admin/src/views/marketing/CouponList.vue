<template>
  <div class="page-container">
    <div class="table-card">
      <div class="filter-bar">
        <el-button type="primary" @click="openDialog(null)">+ 新增优惠券</el-button>
      </div>
      <el-table :data="list" stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="name" label="名称" min-width="140" />
        <el-table-column prop="type" label="类型" width="90">
          <template #default="{ row }">
            <el-tag :type="row.type === 1 ? 'success' : row.type === 2 ? 'warning' : 'primary'" size="small">
              {{ row.type === 1 ? '满减券' : row.type === 2 ? '折扣券' : '立减券' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="value" label="面值/折扣" width="100">
          <template #default="{ row }">
            {{ row.type === 1 ? `¥${row.value}` : row.type === 2 ? `${row.value}折` : `¥${row.value}` }}
          </template>
        </el-table-column>
        <el-table-column prop="min_amount" label="最低消费" width="90">
          <template #default="{ row }">¥{{ row.min_amount || 0 }}</template>
        </el-table-column>
        <el-table-column prop="valid_start" label="有效期" width="200">
          <template #default="{ row }">{{ row.valid_start }} ~ {{ row.valid_end }}</template>
        </el-table-column>
        <el-table-column label="库存" width="100">
          <template #default="{ row }">{{ row.remain_count }} / {{ row.total_count }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">{{ row.status === 1 ? '启用' : '停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openDialog(row)">编辑</el-button>
            <el-button link type="success" size="small" @click="openDistribute(row)">发放</el-button>
            <el-popconfirm title="确定删除？" @confirm="handleDelete(row.id)">
              <template #reference><el-button link type="danger" size="small">删除</el-button></template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="editId ? '编辑优惠券' : '新增优惠券'" width="550px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="100px">
        <el-form-item label="名称" prop="name"><el-input v-model="form.name" /></el-form-item>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="类型" prop="type">
              <el-select v-model="form.type"><el-option label="满减券" :value="1" /><el-option label="折扣券" :value="2" /><el-option label="立减券" :value="3" /></el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="面值" prop="value"><el-input-number v-model="form.value" :min="0" :precision="1" style="width:100%;" /></el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="最低消费"><el-input-number v-model="form.min_amount" :min="0" :precision="2" style="width:100%;" /></el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12"><el-form-item label="开始日期" prop="valid_start"><el-date-picker v-model="form.valid_start" type="date" value-format="YYYY-MM-DD" style="width:100%;" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="结束日期" prop="valid_end"><el-date-picker v-model="form.valid_end" type="date" value-format="YYYY-MM-DD" style="width:100%;" /></el-form-item></el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12"><el-form-item label="总数量"><el-input-number v-model="form.total_count" :min="1" style="width:100%;" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="状态"><el-select v-model="form.status"><el-option label="启用" :value="1" /><el-option label="停用" :value="0" /></el-select></el-form-item></el-col>
        </el-row>
        <el-form-item label="描述"><el-input v-model="form.description" type="textarea" :rows="2" /></el-form-item>
        <el-form-item label="排序"><el-input-number v-model="form.sort_id" :min="0" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="distributeVisible" title="发放优惠券" width="400px" destroy-on-close>
      <el-form label-width="80px">
        <el-form-item label="优惠券">{{ distributeCouponName }}</el-form-item>
        <el-form-item label="用户ID"><el-input v-model="distributeUserId" placeholder="输入用户ID，多个用逗号分隔" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="distributeVisible = false">取消</el-button>
        <el-button type="primary" @click="handleDistribute" :loading="distributeLoading">确定发放</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getCoupons, addCoupon, updateCoupon, deleteCoupon, distributeCoupon } from '@/api'

const loading = ref(false)
const list = ref([])
const dialogVisible = ref(false)
const editId = ref(null)
const submitting = ref(false)
const formRef = ref(null)

const distributeVisible = ref(false)
const distributeCouponId = ref(null)
const distributeCouponName = ref('')
const distributeUserId = ref('')
const distributeLoading = ref(false)

const defaultForm = { name: '', type: 1, value: 0, min_amount: 0, valid_start: '', valid_end: '', total_count: 100, remain_count: 100, status: 1, description: '', sort_id: 0 }
const form = reactive({ ...defaultForm })
const formRules = { name: [{ required: true, message: '请输入名称', trigger: 'blur' }], type: [{ required: true, message: '请选择类型', trigger: 'change' }], value: [{ required: true, message: '请输入面值', trigger: 'blur' }] }

const loadData = async () => {
  loading.value = true
  try { const res = await getCoupons(); list.value = res.data || [] }
  finally { loading.value = false }
}

const openDialog = (row) => { editId.value = row?.id || null; Object.assign(form, row ? { ...row } : { ...defaultForm }); dialogVisible.value = true }

const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    if (editId.value) { await updateCoupon(editId.value, form); ElMessage.success('更新成功') }
    else { await addCoupon(form); ElMessage.success('添加成功') }
    dialogVisible.value = false; loadData()
  } finally { submitting.value = false }
}

const handleDelete = async (id) => { await deleteCoupon(id); ElMessage.success('删除成功'); loadData() }

const openDistribute = (row) => { distributeCouponId.value = row.id; distributeCouponName.value = row.name; distributeUserId.value = ''; distributeVisible.value = true }

const handleDistribute = async () => {
  if (!distributeUserId.value.trim()) { ElMessage.warning('请输入用户ID'); return }
  distributeLoading.value = true
  try {
    const userIds = distributeUserId.value.split(',').map(id => id.trim()).filter(Boolean)
    await distributeCoupon(distributeCouponId.value, { userIds })
    ElMessage.success('发放成功')
    distributeVisible.value = false
  } finally { distributeLoading.value = false }
}

onMounted(loadData)
</script>
