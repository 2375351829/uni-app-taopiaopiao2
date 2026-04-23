<template>
  <div class="page-container">
    <div class="table-card">
      <div class="filter-bar">
        <el-input v-model="keyword" placeholder="搜索昵称/手机号" clearable style="width: 220px;" @keyup.enter="loadData" />
        <el-select v-model="vipFilter" placeholder="VIP状态" clearable style="width: 120px;">
          <el-option label="VIP" :value="1" /><el-option label="普通" :value="0" />
        </el-select>
        <el-button type="primary" @click="loadData">搜索</el-button>
      </div>

      <el-table :data="list" stripe v-loading="loading">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column label="头像" width="70">
          <template #default="{ row }">
            <el-avatar :src="row.avatar_url" :size="36" v-if="row.avatar_url" />
            <el-avatar :size="36" v-else>{{ row.nickname?.charAt(0) || 'U' }}</el-avatar>
          </template>
        </el-table-column>
        <el-table-column prop="nickname" label="昵称" width="120" />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column prop="gender" label="性别" width="60">
          <template #default="{ row }">{{ row.gender === 1 ? '男' : row.gender === 2 ? '女' : '未知' }}</template>
        </el-table-column>
        <el-table-column prop="is_vip" label="VIP" width="70">
          <template #default="{ row }">
            <el-tag :type="row.is_vip ? 'warning' : 'info'" size="small">{{ row.is_vip ? 'VIP' : '普通' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="vip_expire_time" label="VIP到期" width="110">
          <template #default="{ row }">{{ row.is_vip ? row.vip_expire_time : '-' }}</template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'danger'" size="small">{{ row.status === 1 ? '正常' : '禁用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="注册时间" width="160" />
        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openEdit(row)" v-if="adminStore.hasPermission('user:edit')">编辑</el-button>
            <el-button link type="warning" size="small" @click="openResetPwd(row)" v-if="adminStore.hasPermission('user:edit')">重置密码</el-button>
            <el-button link type="primary" size="small" @click="toggleVip(row)" v-if="adminStore.hasPermission('user:edit')">
              {{ row.is_vip ? '取消VIP' : '设为VIP' }}
            </el-button>
            <el-button link :type="row.status === 1 ? 'danger' : 'success'" size="small" @click="toggleStatus(row)" v-if="adminStore.hasPermission('user:edit')">
              {{ row.status === 1 ? '禁用' : '启用' }}
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrap">
        <el-pagination v-model:current-page="page" v-model:page-size="pageSize" :total="total" :page-sizes="[10, 20, 50]" layout="total, sizes, prev, pager, next" @change="loadData" />
      </div>
    </div>

    <el-dialog v-model="editDialogVisible" title="编辑用户" width="500px" destroy-on-close>
      <el-form :model="editForm" label-width="80px">
        <el-form-item label="昵称">
          <el-input v-model="editForm.nickname" placeholder="请输入昵称" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="editForm.phone" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="性别">
          <el-radio-group v-model="editForm.gender">
            <el-radio :value="0">未知</el-radio>
            <el-radio :value="1">男</el-radio>
            <el-radio :value="2">女</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="生日">
          <el-date-picker v-model="editForm.birthday" type="date" placeholder="选择生日" value-format="YYYY-MM-DD" style="width: 100%;" />
        </el-form-item>
        <el-form-item label="头像URL">
          <el-input v-model="editForm.avatar" placeholder="请输入头像URL" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="doEdit" :loading="editLoading">保存</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="resetPwdDialogVisible" title="重置密码" width="400px" destroy-on-close>
      <el-form :model="resetPwdForm" label-width="80px">
        <el-form-item label="用户">
          <span>{{ resetPwdForm.nickname || '-' }}</span>
        </el-form-item>
        <el-form-item label="新密码" required>
          <el-input v-model="resetPwdForm.password" type="password" show-password placeholder="请输入新密码（至少6位）" />
        </el-form-item>
        <el-form-item label="确认密码" required>
          <el-input v-model="resetPwdForm.confirmPassword" type="password" show-password placeholder="请确认新密码" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="resetPwdDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="doResetPwd" :loading="resetPwdLoading">确认重置</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getUsers, updateUserVip, updateUserStatus, updateUser, resetUserPassword } from '@/api'
import { useAdminStore } from '@/store/admin'

const adminStore = useAdminStore()
const loading = ref(false)
const list = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(20)
const keyword = ref('')
const vipFilter = ref(null)

const editDialogVisible = ref(false)
const editForm = ref({ id: null, nickname: '', phone: '', gender: 0, birthday: '', avatar: '' })
const editLoading = ref(false)

const resetPwdDialogVisible = ref(false)
const resetPwdForm = ref({ id: null, nickname: '', password: '', confirmPassword: '' })
const resetPwdLoading = ref(false)

const loadData = async () => {
  loading.value = true
  try {
    const params = { page: page.value, pageSize: pageSize.value }
    if (keyword.value) params.keyword = keyword.value
    if (vipFilter.value !== null && vipFilter.value !== '') params.isVip = vipFilter.value
    const res = await getUsers(params)
    list.value = res.data.list || []
    total.value = res.data.total || 0
  } finally { loading.value = false }
}

const openEdit = (row) => {
  editForm.value = {
    id: row.id,
    nickname: row.nickname || '',
    phone: row.phone || '',
    gender: row.gender || 0,
    birthday: row.birthday || '',
    avatar: row.avatar_url || ''
  }
  editDialogVisible.value = true
}

const doEdit = async () => {
  if (!editForm.value.nickname) { ElMessage.warning('昵称不能为空'); return }
  editLoading.value = true
  try {
    await updateUser(editForm.value.id, {
      nickname: editForm.value.nickname,
      phone: editForm.value.phone,
      gender: editForm.value.gender,
      birthday: editForm.value.birthday || null,
      avatar: editForm.value.avatar || null
    })
    ElMessage.success('用户信息更新成功')
    editDialogVisible.value = false
    loadData()
  } catch (e) {
    ElMessage.error(e.message || '更新失败')
  } finally { editLoading.value = false }
}

const openResetPwd = (row) => {
  resetPwdForm.value = { id: row.id, nickname: row.nickname, password: '', confirmPassword: '' }
  resetPwdDialogVisible.value = true
}

const doResetPwd = async () => {
  if (!resetPwdForm.value.password || resetPwdForm.value.password.length < 6) {
    ElMessage.warning('密码至少6位')
    return
  }
  if (resetPwdForm.value.password !== resetPwdForm.value.confirmPassword) {
    ElMessage.warning('两次输入的密码不一致')
    return
  }
  resetPwdLoading.value = true
  try {
    await resetUserPassword(resetPwdForm.value.id, { password: resetPwdForm.value.password })
    ElMessage.success('密码重置成功')
    resetPwdDialogVisible.value = false
  } catch (e) {
    ElMessage.error(e.message || '重置失败')
  } finally { resetPwdLoading.value = false }
}

const toggleVip = async (row) => {
  const action = row.is_vip ? '取消' : '设置'
  await ElMessageBox.confirm(`确定${action}该用户的VIP状态？`, '确认')
  const date = new Date()
  date.setFullYear(date.getFullYear() + 1)
  await updateUserVip(row.id, { is_vip: row.is_vip ? 0 : 1, vip_expire_time: row.is_vip ? null : date.toISOString().slice(0, 10) })
  ElMessage.success(`${action}VIP成功`)
  loadData()
}

const toggleStatus = async (row) => {
  const action = row.status === 1 ? '禁用' : '启用'
  await ElMessageBox.confirm(`确定${action}该用户？`, '确认')
  await updateUserStatus(row.id, { status: row.status === 1 ? 0 : 1 })
  ElMessage.success(`${action}成功`)
  loadData()
}

onMounted(loadData)
</script>
