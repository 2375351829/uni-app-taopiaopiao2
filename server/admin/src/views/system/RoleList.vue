<template>
  <div class="page-container">
    <div class="table-card">
      <div class="filter-bar">
        <el-button type="primary" @click="openDialog(null)">+ 新增角色</el-button>
      </div>
      <el-table :data="list" stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="role_name" label="角色名称" width="140" />
        <el-table-column prop="role_code" label="角色编码" width="140" />
        <el-table-column prop="description" label="描述" min-width="200" />
        <el-table-column label="权限数" width="80">
          <template #default="{ row }">{{ row.permissions?.length || 0 }}</template>
        </el-table-column>
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openPermDialog(row)">分配权限</el-button>
            <el-button link type="primary" size="small" @click="openDialog(row)">编辑</el-button>
            <el-popconfirm title="确定删除？" @confirm="handleDelete(row.id)">
              <template #reference><el-button link type="danger" size="small">删除</el-button></template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-dialog v-model="dialogVisible" :title="editId ? '编辑角色' : '新增角色'" width="450px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="80px">
        <el-form-item label="名称" prop="role_name"><el-input v-model="form.role_name" /></el-form-item>
        <el-form-item label="编码" prop="role_code"><el-input v-model="form.role_code" /></el-form-item>
        <el-form-item label="描述"><el-input v-model="form.description" type="textarea" :rows="2" /></el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="permDialogVisible" title="分配权限" width="500px" destroy-on-close>
      <el-tree ref="permTreeRef" :data="permTree" show-checkbox node-key="id" :default-checked-keys="checkedKeys" :props="{ label: 'permission_name', children: 'children' }" />
      <template #footer>
        <el-button @click="permDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handlePermSubmit" :loading="permSubmitting">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getRoles, addRole, updateRole, deleteRole, updateRolePermissions, getPermissions } from '@/api'

const loading = ref(false)
const list = ref([])
const dialogVisible = ref(false)
const editId = ref(null)
const submitting = ref(false)
const formRef = ref(null)

const permDialogVisible = ref(false)
const permTree = ref([])
const checkedKeys = ref([])
const currentRoleId = ref(null)
const permTreeRef = ref(null)
const permSubmitting = ref(false)

const defaultForm = { role_name: '', role_code: '', description: '' }
const form = reactive({ ...defaultForm })
const formRules = { role_name: [{ required: true, message: '请输入名称', trigger: 'blur' }], role_code: [{ required: true, message: '请输入编码', trigger: 'blur' }] }

const loadData = async () => {
  loading.value = true
  try { const res = await getRoles(); list.value = res.data || [] }
  finally { loading.value = false }
}

const openDialog = (row) => { editId.value = row?.id || null; Object.assign(form, row ? { ...row } : { ...defaultForm }); dialogVisible.value = true }

const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    if (editId.value) { await updateRole(editId.value, form); ElMessage.success('更新成功') }
    else { await addRole(form); ElMessage.success('添加成功') }
    dialogVisible.value = false; loadData()
  } finally { submitting.value = false }
}

const handleDelete = async (id) => { await deleteRole(id); ElMessage.success('删除成功'); loadData() }

const openPermDialog = async (row) => {
  currentRoleId.value = row.id
  const res = await getPermissions()
  const perms = res.data || []
  const parents = perms.filter(p => p.type === 1)
  permTree.value = parents.map(p => ({
    ...p,
    children: perms.filter(c => c.parent_id === p.id && c.type === 2)
  }))
  checkedKeys.value = (row.permissions || []).map(p => p.id).filter(id => perms.find(p => p.id === id && p.type === 2))
  permDialogVisible.value = true
}

const handlePermSubmit = async () => {
  const checked = permTreeRef.value.getCheckedKeys()
  const halfChecked = permTreeRef.value.getHalfCheckedKeys()
  permSubmitting.value = true
  try {
    await updateRolePermissions(currentRoleId.value, { permissionIds: [...checked, ...halfChecked] })
    ElMessage.success('权限更新成功')
    permDialogVisible.value = false
    loadData()
  } finally { permSubmitting.value = false }
}

onMounted(loadData)
</script>
