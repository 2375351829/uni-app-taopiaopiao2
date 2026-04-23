<template>
  <div class="page-container">
    <div class="table-card">
      <el-table :data="permTree" stripe v-loading="loading" row-key="id" default-expand-all>
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="permission_name" label="权限名称" min-width="160" />
        <el-table-column prop="permission_code" label="权限编码" min-width="160" />
        <el-table-column prop="type" label="类型" width="90">
          <template #default="{ row }">
            <el-tag :type="row.type === 1 ? '' : 'success'" size="small">{{ row.type === 1 ? '菜单' : '按钮' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="sort_order" label="排序" width="70" />
      </el-table>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getPermissions } from '@/api'

const loading = ref(false)
const permTree = ref([])

const loadData = async () => {
  loading.value = true
  try {
    const res = await getPermissions()
    const perms = res.data || []
    const parents = perms.filter(p => p.type === 1).sort((a, b) => a.sort_order - b.sort_order)
    permTree.value = parents.map(p => ({
      ...p,
      children: perms.filter(c => c.parent_id === p.id && c.type === 2)
    }))
  } finally { loading.value = false }
}

onMounted(loadData)
</script>
