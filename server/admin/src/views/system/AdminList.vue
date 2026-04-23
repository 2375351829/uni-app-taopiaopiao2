<template>
  <div class="page-container">
    <div class="table-card">
      <div class="filter-bar">
        <el-button type="primary" @click="openDialog(null)">+ 新增管理员</el-button>
      </div>
      <el-table :data="list" stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="username" label="用户名" width="140" />
        <el-table-column prop="real_name" label="真实姓名" width="120" />
        <el-table-column label="角色" width="140">
          <template #default="{ row }">{{ row.role?.role_name || '-' }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">{{ row.status === 1 ? '启用' : '禁用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="last_login_time" label="最后登录" width="160" />
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openDialog(row)">编辑</el-button>
            <el-button link type="warning" size="small" @click="resetPassword(row)">重置密码</el-button>
            <el-popconfirm title="确定删除？" @confirm="handleDelete(row.id)">
              <template #reference><el-button link type="danger" size="small">删除</el-button></template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="editId ? '编辑管理员' : '新增管理员'" width="450px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="80px">
        <el-form-item label="用户名" prop="username"><el-input v-model="form.username" :disabled="!!editId" /></el-form-item>
        <el-form-item label="密码" prop="password" v-if="!editId"><el-input v-model="form.password" type="password" show-password /></el-form-item>
        <el-form-item label="姓名" prop="real_name"><el-input v-model="form.real_name" /></el-form-item>
        <el-form-item label="角色" prop="role_id">
          <el-select v-model="form.role_id" style="width: 100%;">
            <el-option v-for="r in roleList" :key="r.id" :label="r.role_name" :value="r.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="form.status"><el-option label="启用" :value="1" /><el-option label="禁用" :value="0" /></el-select>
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
import { ElMessage, ElMessageBox } from 'element-plus'
import { getAdmins, addAdmin, updateAdmin, deleteAdmin, getRoles } from '@/api'

const loading = ref(false)
const list = ref([])
const roleList = ref([])
const dialogVisible = ref(false)
const editId = ref(null)
const submitting = ref(false)
const formRef = ref(null)

const defaultForm = { username: '', password: '', real_name: '', role_id: null, status: 1 }
const form = reactive({ ...defaultForm })
const formRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  real_name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  role_id: [{ required: true, message: '请选择角色', trigger: 'change' }]
}

const loadData = async () => {
  loading.value = true
  try { const res = await getAdmins(); list.value = res.data || [] }
  finally { loading.value = false }
}

const openDialog = async (row) => {
  editId.value = row?.id || null
  Object.assign(form, row ? { ...row, password: '' } : { ...defaultForm })
  const res = await getRoles()
  roleList.value = res.data || []
  dialogVisible.value = true
}

const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    if (editId.value) { await updateAdmin(editId.value, form); ElMessage.success('更新成功') }
    else { await addAdmin(form); ElMessage.success('添加成功') }
    dialogVisible.value = false; loadData()
  } finally { submitting.value = false }
}

const handleDelete = async (id) => { await deleteAdmin(id); ElMessage.success('删除成功'); loadData() }

const resetPassword = async (row) => {
  await ElMessageBox.confirm(`确定将 ${row.username} 的密码重置为 admin123？`, '重置密码', { type: 'warning' })
  await updateAdmin(row.id, { password: 'admin123' })
  ElMessage.success('密码已重置为 admin123')
}

onMounted(loadData)
</script>
