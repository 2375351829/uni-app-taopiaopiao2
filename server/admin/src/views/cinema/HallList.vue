<template>
  <div class="page-container">
    <div class="table-card">
      <div class="filter-bar">
        <el-select v-model="filterCinemaId" placeholder="选择影院" clearable style="width: 200px;" @change="loadData" />
        <el-button type="primary" @click="openDialog(null)">+ 新增影厅</el-button>
      </div>
      <el-table :data="list" stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column label="影院" min-width="180">
          <template #default="{ row }">{{ row.cinema?.name || '-' }}</template>
        </el-table-column>
        <el-table-column prop="name" label="影厅名称" width="160" />
        <el-table-column prop="hall_type" label="类型" width="120" />
        <el-table-column prop="total_rows" label="行数" width="70" />
        <el-table-column prop="total_cols" label="列数" width="70" />
        <el-table-column prop="total_seats" label="总座位" width="80" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">{{ row.status === 1 ? '启用' : '停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openDialog(row)">编辑</el-button>
            <el-popconfirm title="确定删除？" @confirm="handleDelete(row.id)">
              <template #reference><el-button link type="danger" size="small">删除</el-button></template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="editId ? '编辑影厅' : '新增影厅'" width="500px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="100px">
        <el-form-item label="所属影院" prop="cinema_id">
          <el-select v-model="form.cinema_id" style="width: 100%;">
            <el-option v-for="c in cinemaList" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="影厅名称" prop="name"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="影厅类型"><el-input v-model="form.hall_type" placeholder="如: IMAX, 杜比全景声, 普通" /></el-form-item>
        <el-row :gutter="20">
          <el-col :span="8"><el-form-item label="行数"><el-input-number v-model="form.total_rows" :min="1" style="width:100%;" /></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="列数"><el-input-number v-model="form.total_cols" :min="1" style="width:100%;" /></el-form-item></el-col>
          <el-col :span="8"><el-form-item label="总座位"><el-input-number v-model="form.total_seats" :min="1" style="width:100%;" /></el-form-item></el-col>
        </el-row>
        <el-form-item label="状态">
          <el-select v-model="form.status"><el-option label="启用" :value="1" /><el-option label="停用" :value="0" /></el-select>
        </el-form-item>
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
import { getHalls, addHall, updateHall, deleteHall, getCinemas } from '@/api'

const loading = ref(false)
const list = ref([])
const filterCinemaId = ref(null)
const dialogVisible = ref(false)
const editId = ref(null)
const submitting = ref(false)
const formRef = ref(null)
const cinemaList = ref([])

const defaultForm = { cinema_id: null, name: '', hall_type: '普通', total_rows: 8, total_cols: 16, total_seats: 128, status: 1 }
const form = reactive({ ...defaultForm })
const formRules = { cinema_id: [{ required: true, message: '请选择影院', trigger: 'change' }], name: [{ required: true, message: '请输入影厅名称', trigger: 'blur' }] }

const loadData = async () => {
  loading.value = true
  try { const params = {}; if (filterCinemaId.value) params.cinemaId = filterCinemaId.value; const res = await getHalls(params); list.value = res.data || [] }
  finally { loading.value = false }
}

const openDialog = async (row) => {
  editId.value = row?.id || null
  Object.assign(form, row ? { ...row } : { ...defaultForm })
  const res = await getCinemas({ page: 1, pageSize: 100 })
  cinemaList.value = res.data.list || []
  dialogVisible.value = true
}

const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    if (editId.value) { await updateHall(editId.value, form); ElMessage.success('更新成功') }
    else { await addHall(form); ElMessage.success('添加成功') }
    dialogVisible.value = false; loadData()
  } finally { submitting.value = false }
}

const handleDelete = async (id) => { await deleteHall(id); ElMessage.success('删除成功'); loadData() }

onMounted(loadData)
</script>
