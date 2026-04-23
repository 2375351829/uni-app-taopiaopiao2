<template>
  <div class="page-container">
    <div class="table-card">
      <div class="filter-bar">
        <el-button type="primary" @click="openDialog(null)">+ 新增轮播图</el-button>
      </div>
      <el-table :data="list" stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column label="图片" width="160">
          <template #default="{ row }">
            <el-image :src="row.image_url" style="width: 120px; height: 50px;" fit="cover" v-if="row.image_url" />
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" min-width="140" />
        <el-table-column prop="link_type" label="跳转类型" width="90">
          <template #default="{ row }">{{ linkTypeMap[row.link_type] || '无' }}</template>
        </el-table-column>
        <el-table-column prop="link_value" label="跳转值" min-width="120" />
        <el-table-column prop="sort_order" label="排序" width="70" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'" size="small">{{ row.status === 1 ? '启用' : '停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="有效期" width="200">
          <template #default="{ row }">{{ row.start_time }} ~ {{ row.end_time }}</template>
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

    <el-dialog v-model="dialogVisible" :title="editId ? '编辑轮播图' : '新增轮播图'" width="550px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="100px">
        <el-form-item label="标题" prop="title"><el-input v-model="form.title" /></el-form-item>
        <el-form-item label="图片URL" prop="image_url"><el-input v-model="form.image_url" /></el-form-item>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="跳转类型">
              <el-select v-model="form.link_type"><el-option label="无" :value="0" /><el-option label="影片" :value="1" /><el-option label="活动" :value="2" /></el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="跳转值"><el-input v-model="form.link_value" /></el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="排序"><el-input-number v-model="form.sort_order" :min="0" /></el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12"><el-form-item label="开始日期"><el-date-picker v-model="form.start_time" type="date" value-format="YYYY-MM-DD" style="width:100%;" /></el-form-item></el-col>
          <el-col :span="12"><el-form-item label="结束日期"><el-date-picker v-model="form.end_time" type="date" value-format="YYYY-MM-DD" style="width:100%;" /></el-form-item></el-col>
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
import { getBanners, addBanner, updateBanner, deleteBanner } from '@/api'

const loading = ref(false)
const list = ref([])
const dialogVisible = ref(false)
const editId = ref(null)
const submitting = ref(false)
const formRef = ref(null)

const linkTypeMap = { 0: '无', 1: '影片详情', 2: '活动页' }

const defaultForm = { title: '', image_url: '', link_type: 0, link_value: '', sort_order: 1, status: 1, start_time: '', end_time: '' }
const form = reactive({ ...defaultForm })
const formRules = { title: [{ required: true, message: '请输入标题', trigger: 'blur' }], image_url: [{ required: true, message: '请输入图片URL', trigger: 'blur' }] }

const loadData = async () => {
  loading.value = true
  try { const res = await getBanners(); list.value = res.data || [] }
  finally { loading.value = false }
}

const openDialog = (row) => { editId.value = row?.id || null; Object.assign(form, row ? { ...row } : { ...defaultForm }); dialogVisible.value = true }

const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    if (editId.value) { await updateBanner(editId.value, form); ElMessage.success('更新成功') }
    else { await addBanner(form); ElMessage.success('添加成功') }
    dialogVisible.value = false; loadData()
  } finally { submitting.value = false }
}

const handleDelete = async (id) => { await deleteBanner(id); ElMessage.success('删除成功'); loadData() }

onMounted(loadData)
</script>
