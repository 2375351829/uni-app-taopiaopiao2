<template>
  <div class="page-container">
    <div class="table-card">
      <div class="filter-bar">
        <el-select v-model="filterCinemaId" placeholder="选择影院" clearable style="width: 180px;" @change="loadData">
          <el-option v-for="c in cinemaList" :key="c.id" :label="c.name" :value="c.id" />
        </el-select>
        <el-select v-model="filterMovieId" placeholder="选择影片" clearable style="width: 180px;" @change="loadData">
          <el-option v-for="m in movieList" :key="m.id" :label="m.title" :value="m.id" />
        </el-select>
        <el-date-picker v-model="filterDate" type="date" placeholder="选择日期" value-format="YYYY-MM-DD" @change="loadData" style="width: 160px;" />
        <el-button type="primary" @click="openDialog(null)" v-if="adminStore.hasPermission('schedule:add')">+ 新增排片</el-button>
      </div>

      <el-table :data="list" stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column label="影片" min-width="140">
          <template #default="{ row }">{{ row.movie?.title || '-' }}</template>
        </el-table-column>
        <el-table-column label="影院" min-width="140">
          <template #default="{ row }">{{ row.cinema?.name || '-' }}</template>
        </el-table-column>
        <el-table-column label="影厅" width="120">
          <template #default="{ row }">{{ row.hall?.name || '-' }}</template>
        </el-table-column>
        <el-table-column prop="show_date" label="日期" width="110" />
        <el-table-column prop="show_time" label="开始" width="70" />
        <el-table-column prop="end_time" label="结束" width="70" />
        <el-table-column prop="language_version" label="版本" width="90" />
        <el-table-column prop="price" label="票价" width="70">
          <template #default="{ row }">¥{{ row.price }}</template>
        </el-table-column>
        <el-table-column prop="vip_price" label="VIP价" width="70">
          <template #default="{ row }">¥{{ row.vip_price || '-' }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : row.status === 2 ? 'danger' : 'info'" size="small">
              {{ row.status === 1 ? '可售' : row.status === 2 ? '已满' : row.status === 3 ? '已结束' : '取消' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right">
          <template #default="{ row }">
            <el-popconfirm title="确定删除该排片？" @confirm="handleDelete(row.id)" v-if="adminStore.hasPermission('schedule:add')">
              <template #reference><el-button link type="danger" size="small">删除</el-button></template>
            </el-popconfirm>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination v-model:current-page="page" v-model:page-size="pageSize" :total="total" :page-sizes="[10, 20, 50]" layout="total, sizes, prev, pager, next" @change="loadData" />
      </div>
    </div>

    <el-dialog v-model="dialogVisible" title="新增排片" width="550px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="formRules" label-width="100px">
        <el-form-item label="影片" prop="movie_id">
          <el-select v-model="form.movie_id" placeholder="选择影片" style="width: 100%;">
            <el-option v-for="m in movieList" :key="m.id" :label="m.title" :value="m.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="影院" prop="cinema_id">
          <el-select v-model="form.cinema_id" placeholder="选择影院" style="width: 100%;" @change="onCinemaChange">
            <el-option v-for="c in cinemaList" :key="c.id" :label="c.name" :value="c.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="影厅" prop="hall_id">
          <el-select v-model="form.hall_id" placeholder="选择影厅" style="width: 100%;">
            <el-option v-for="h in hallList" :key="h.id" :label="`${h.name} (${h.hall_type})`" :value="h.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="放映日期" prop="show_date">
          <el-date-picker v-model="form.show_date" type="date" value-format="YYYY-MM-DD" style="width: 100%;" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="开始时间" prop="show_time">
              <el-time-select v-model="form.show_time" start="06:00" step="00:10" end="24:00" placeholder="选择时间" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束时间" prop="end_time">
              <el-time-select v-model="form.end_time" start="06:00" step="00:10" end="24:00" placeholder="选择时间" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="语言版本">
          <el-input v-model="form.language_version" placeholder="如: 国语2D" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="票价" prop="price">
              <el-input-number v-model="form.price" :min="0" :precision="2" style="width: 100%;" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="VIP票价">
              <el-input-number v-model="form.vip_price" :min="0" :precision="2" style="width: 100%;" />
            </el-form-item>
          </el-col>
        </el-row>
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
import { getSchedules, addSchedule, deleteSchedule, getCinemas, getHalls, getMovies } from '@/api'
import { useAdminStore } from '@/store/admin'

const adminStore = useAdminStore()
const loading = ref(false)
const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const filterCinemaId = ref(null)
const filterMovieId = ref(null)
const filterDate = ref(null)
const dialogVisible = ref(false)
const submitting = ref(false)
const formRef = ref(null)

const cinemaList = ref([])
const movieList = ref([])
const hallList = ref([])

const defaultForm = { movie_id: null, cinema_id: null, hall_id: null, show_date: '', show_time: '', end_time: '', language_version: '', price: 0, vip_price: 0 }
const form = reactive({ ...defaultForm })
const formRules = {
  movie_id: [{ required: true, message: '请选择影片', trigger: 'change' }],
  cinema_id: [{ required: true, message: '请选择影院', trigger: 'change' }],
  hall_id: [{ required: true, message: '请选择影厅', trigger: 'change' }],
  show_date: [{ required: true, message: '请选择日期', trigger: 'change' }],
  show_time: [{ required: true, message: '请选择开始时间', trigger: 'change' }],
  end_time: [{ required: true, message: '请选择结束时间', trigger: 'change' }],
  price: [{ required: true, message: '请输入票价', trigger: 'blur' }]
}

const loadData = async () => {
  loading.value = true
  try {
    const params = { page: page.value, pageSize: pageSize.value }
    if (filterCinemaId.value) params.cinemaId = filterCinemaId.value
    if (filterMovieId.value) params.movieId = filterMovieId.value
    if (filterDate.value) params.date = filterDate.value
    const res = await getSchedules(params)
    list.value = res.data.list || []
    total.value = res.data.total || 0
  } finally { loading.value = false }
}

const onCinemaChange = async (cinemaId) => {
  form.hall_id = null
  if (!cinemaId) { hallList.value = []; return }
  const res = await getHalls({ cinemaId })
  hallList.value = res.data || []
}

const openDialog = async () => {
  Object.assign(form, { ...defaultForm })
  dialogVisible.value = true
  const [cinemaRes, movieRes] = await Promise.all([getCinemas({ page: 1, pageSize: 100 }), getMovies({ page: 1, pageSize: 100 })])
  cinemaList.value = cinemaRes.data.list || []
  movieList.value = movieRes.data.list || []
}

const handleSubmit = async () => {
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    await addSchedule(form)
    ElMessage.success('添加成功')
    dialogVisible.value = false
    loadData()
  } finally { submitting.value = false }
}

const handleDelete = async (id) => { await deleteSchedule(id); ElMessage.success('删除成功'); loadData() }

onMounted(loadData)
</script>
