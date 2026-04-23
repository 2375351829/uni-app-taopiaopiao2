<template>
  <div class="page-container">
    <div class="table-card">
      <div class="filter-bar">
        <el-button type="primary" @click="openDialog(null)" v-if="adminStore.hasPermission('cinema:add')">+ 新增影院</el-button>
      </div>
      <el-table :data="list" stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column label="封面" width="70">
          <template #default="{ row }">
            <el-image :src="row.cover_url" style="width: 50px; height: 50px;" fit="cover" v-if="row.cover_url" />
          </template>
        </el-table-column>
        <el-table-column prop="name" label="影院名称" min-width="200" />
        <el-table-column prop="district" label="区域" width="90" />
        <el-table-column prop="phone" label="电话" width="130" />
        <el-table-column prop="rating" label="评分" width="60">
          <template #default="{ row }"><span style="color: #F977A6;">{{ row.rating }}</span></template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">{{ row.status === 1 ? '营业' : '停业' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openDialog(row)" v-if="adminStore.hasPermission('cinema:edit')">编辑</el-button>
            <el-popconfirm title="确定删除？" @confirm="handleDelete(row.id)" v-if="adminStore.hasPermission('cinema:delete')">
              <template #reference><el-button link type="danger" size="small">删除</el-button></template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
      <div class="pagination-wrap">
        <el-pagination v-model:current-page="page" v-model:page-size="pageSize" :total="total" layout="total, sizes, prev, pager, next" @change="loadData" />
      </div>
    </div>

    <el-dialog v-model="dialogVisible" :title="editId ? '编辑影院' : '新增影院'" width="650px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="100px">
        <el-form-item label="影院名称" prop="name"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="地址" prop="address"><el-input v-model="form.address" /></el-form-item>
        <el-row :gutter="20">
          <el-col :span="8"><el-form-item label="城市"><el-input v-model="form.city" /></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="区域"><el-input v-model="form.district" /></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="电话"><el-input v-model="form.phone" /></el-form-item></el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8"><el-form-item label="纬度"><el-input-number v-model="form.latitude" :precision="7" style="width:100%;" /></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="经度"><el-input-number v-model="form.longitude" :precision="7" style="width:100%;" /></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="评分"><el-input-number v-model="form.rating" :min="0" :max="10" :precision="1" style="width:100%;" /></el-form-item></el-col>
        </el-row>
        <el-form-item label="营业时间"><el-input v-model="form.business_hours" placeholder="如: 09:00-23:30" /></el-form-item>
        <el-form-item label="服务设施"><el-input v-model="form.services" placeholder="如: 停车场,WIFI,3D眼镜" /></el-form-item>
        <el-form-item label="封面URL"><el-input v-model="form.cover_url" /></el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status"><el-option label="营业" :value="1" /><el-option label="停业" :value="0" /></el-select>
        </el-form-item>
        <el-form-item label="排序"><el-input-number v-model="form.sort_id" :min="0" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getCinemas, addCinema, updateCinema, deleteCinema } from '@/api'
import { useAdminStore } from '@/store/admin'

const adminStore = useAdminStore()
const loading = ref(false)
const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const dialogVisible = ref(false)
const editId = ref(null)
const submitting = ref(false)
const formRef = ref(null)

const defaultForm = { name: '', address: '', city: '重庆市', district: '两江新区', latitude: 29.66, longitude: 106.61, phone: '', business_hours: '', rating: 0, services: '', cover_url: '', status: 1, sort_id: 0 }
const form = reactive({ ...defaultForm })
const formRules = { name: [{ required: true, message: '请输入影院名称', trigger: 'blur' }], address: [{ required: true, message: '请输入地址', trigger: 'blur' }] }

const loadData = async () => {
  loading.value = true
  try { const res = await getCinemas({ page: page.value, pageSize: pageSize.value }); list.value = res.data.list || []; total.value = res.data.total || 0 }
  finally { loading.value = false }
}

const openDialog = (row) => { editId.value = row?.id || null; Object.assign(form, row ? { ...row } : { ...defaultForm }); dialogVisible.value = true }

const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    if (editId.value) { await updateCinema(editId.value, form); ElMessage.success('更新成功') }
    else { await addCinema(form); ElMessage.success('添加成功') }
    dialogVisible.value = false; loadData()
  } finally { submitting.value = false }
}

const handleDelete = async (id) => { await deleteCinema(id); ElMessage.success('删除成功'); loadData() }

onMounted(loadData)
</script>
