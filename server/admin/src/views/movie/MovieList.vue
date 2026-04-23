<template>
  <div class="page-container">
    <div class="table-card">
      <div class="filter-bar">
        <el-input v-model="keyword" placeholder="搜索电影名称" clearable style="width: 240px;" @keyup.enter="loadData" />
        <el-select v-model="statusFilter" placeholder="状态筛选" clearable style="width: 140px;">
          <el-option label="即将上映" :value="1" />
          <el-option label="正在热映" :value="2" />
        </el-select>
        <el-button type="primary" @click="loadData">搜索</el-button>
        <el-button type="primary" @click="openDialog(null)" v-if="adminStore.hasPermission('movie:add')">+ 新增电影</el-button>
      </div>

      <el-table :data="list" stripe v-loading="loading">
        <el-table-column label="海报" width="80">
          <template #default="{ row }">
            <el-image :src="row.poster_url" style="width: 50px; height: 70px;" fit="cover" v-if="row.poster_url" />
          </template>
        </el-table-column>
        <el-table-column prop="title" label="片名" min-width="140" />
        <el-table-column prop="genres" label="类型" width="120" />
        <el-table-column prop="duration" label="时长" width="80">
          <template #default="{ row }">{{ row.duration ? row.duration + '分' : '-' }}</template>
        </el-table-column>
        <el-table-column prop="rating" label="评分" width="70">
          <template #default="{ row }">
            <span style="color: #F977A6; font-weight: 600;">{{ row.rating || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="release_date" label="上映日期" width="110" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.status === 2 ? 'success' : row.status === 1 ? 'primary' : 'info'" size="small">
              {{ row.status === 2 ? '热映' : row.status === 1 ? '即将上映' : '下架' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openDialog(row)" v-if="adminStore.hasPermission('movie:edit')">编辑</el-button>
            <el-popconfirm title="确定删除该电影？" @confirm="handleDelete(row.id)" v-if="adminStore.hasPermission('movie:delete')">
              <template #reference>
                <el-button link type="danger" size="small">删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination v-model:current-page="page" v-model:page-size="pageSize" :total="total" :page-sizes="[10, 20, 50]" layout="total, sizes, prev, pager, next" @change="loadData" />
      </div>
    </div>

    <el-dialog v-model="dialogVisible" :title="editId ? '编辑电影' : '新增电影'" width="700px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="电影名称" prop="title">
              <el-input v-model="form.title" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="副标题">
              <el-input v-model="form.subtitle" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="类型">
              <el-input v-model="form.genres" placeholder="如: 动作,科幻" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="时长(分)">
              <el-input-number v-model="form.duration" :min="0" style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="上映日期">
              <el-date-picker v-model="form.release_date" type="date" value-format="YYYY-MM-DD" style="width: 100%;" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="国家">
              <el-input v-model="form.country" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="语言">
              <el-input v-model="form.language" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="状态">
              <el-select v-model="form.status" style="width: 100%;">
                <el-option label="即将上映" :value="1" />
                <el-option label="正在热映" :value="2" />
                <el-option label="下架" :value="0" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="评分">
              <el-input-number v-model="form.rating" :min="0" :max="10" :precision="1" style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="评分人数">
              <el-input-number v-model="form.rating_count" :min="0" style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="排序">
              <el-input-number v-model="form.sort_id" :min="0" style="width: 100%;" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="海报URL">
          <el-input v-model="form.poster_url" />
        </el-form-item>
        <el-form-item label="预告片URL">
          <el-input v-model="form.trailer_url" />
        </el-form-item>
        <el-form-item label="剧情简介">
          <el-input v-model="form.synopsis" type="textarea" :rows="4" />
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
import { getMovies, addMovie, updateMovie, deleteMovie } from '@/api'
import { useAdminStore } from '@/store/admin'

const adminStore = useAdminStore()
const loading = ref(false)
const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const keyword = ref('')
const statusFilter = ref(null)
const dialogVisible = ref(false)
const editId = ref(null)
const submitting = ref(false)
const formRef = ref(null)

const defaultForm = { title: '', subtitle: '', genres: '', duration: null, release_date: '', country: '', language: '', status: 1, rating: 0, rating_count: 0, sort_id: 0, poster_url: '', trailer_url: '', synopsis: '' }
const form = reactive({ ...defaultForm })
const formRules = { title: [{ required: true, message: '请输入电影名称', trigger: 'blur' }] }

const loadData = async () => {
  loading.value = true
  try {
    const params = { page: page.value, pageSize: pageSize.value }
    if (keyword.value) params.keyword = keyword.value
    const res = await getMovies(params)
    list.value = res.data.list || []
    total.value = res.data.total || 0
  } finally {
    loading.value = false
  }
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
    if (editId.value) {
      await updateMovie(editId.value, form)
      ElMessage.success('更新成功')
    } else {
      await addMovie(form)
      ElMessage.success('添加成功')
    }
    dialogVisible.value = false
    loadData()
  } finally {
    submitting.value = false
  }
}

const handleDelete = async (id) => {
  await deleteMovie(id)
  ElMessage.success('删除成功')
  loadData()
}

onMounted(loadData)
</script>
