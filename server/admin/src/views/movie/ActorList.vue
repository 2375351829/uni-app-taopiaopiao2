<template>
  <div class="page-container">
    <div class="table-card">
      <div class="filter-bar">
        <el-button type="primary" @click="openDialog(null)">+ 新增演员</el-button>
      </div>
      <el-table :data="list" stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column label="头像" width="70">
          <template #default="{ row }">
            <el-avatar :src="row.avatar_url" :size="40" v-if="row.avatar_url" />
            <el-avatar :size="40" v-else>{{ row.name?.charAt(0) }}</el-avatar>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="姓名" width="120" />
        <el-table-column prop="gender" label="性别" width="60">
          <template #default="{ row }">{{ row.gender === 1 ? '男' : row.gender === 2 ? '女' : '未知' }}</template>
        </el-table-column>
        <el-table-column prop="nationality" label="国籍" width="100" />
        <el-table-column prop="notable_works" label="代表作品" min-width="200" />
        <el-table-column prop="sort_id" label="排序" width="70" />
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

    <el-dialog v-model="dialogVisible" :title="editId ? '编辑演员' : '新增演员'" width="500px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="80px">
        <el-form-item label="姓名" prop="name"><el-input v-model="form.name" /></el-form-item>
        <el-form-item label="性别">
          <el-select v-model="form.gender" style="width: 100%;">
            <el-option label="未知" :value="0" /><el-option label="男" :value="1" /><el-option label="女" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="国籍"><el-input v-model="form.nationality" /></el-form-item>
        <el-form-item label="头像URL"><el-input v-model="form.avatar_url" /></el-form-item>
        <el-form-item label="代表作"><el-input v-model="form.notable_works" /></el-form-item>
        <el-form-item label="简介"><el-input v-model="form.bio" type="textarea" :rows="3" /></el-form-item>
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
import { getActors, addActor, updateActor, deleteActor } from '@/api'

const loading = ref(false)
const list = ref([])
const dialogVisible = ref(false)
const editId = ref(null)
const submitting = ref(false)
const formRef = ref(null)

const defaultForm = { name: '', gender: 0, nationality: '', avatar_url: '', notable_works: '', bio: '', sort_id: 0 }
const form = reactive({ ...defaultForm })
const formRules = { name: [{ required: true, message: '请输入姓名', trigger: 'blur' }] }

const loadData = async () => {
  loading.value = true
  try { const res = await getActors(); list.value = res.data || [] }
  finally { loading.value = false }
}

const openDialog = (row) => {
  editId.value = row?.id || null
  Object.assign(form, row ? { ...row } : { ...defaultForm })
  dialogVisible.value = true
}

const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    if (editId.value) { await updateActor(editId.value, form); ElMessage.success('更新成功') }
    else { await addActor(form); ElMessage.success('添加成功') }
    dialogVisible.value = false; loadData()
  } finally { submitting.value = false }
}

const handleDelete = async (id) => { await deleteActor(id); ElMessage.success('删除成功'); loadData() }

onMounted(loadData)
</script>
