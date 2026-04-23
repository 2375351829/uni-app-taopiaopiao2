<template>
  <el-container class="main-layout">
    <el-aside :width="isCollapsed ? '64px' : '220px'" class="sidebar">
      <div class="logo-area">
        <span class="logo-icon">🎬</span>
        <span v-show="!isCollapsed" class="logo-text">淘票票管理后台</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapsed"
        :collapse-transition="false"
        background-color="#001529"
        text-color="#ffffffb3"
        active-text-color="#fff"
        class="sidebar-menu"
        router
      >
        <el-menu-item index="/dashboard">
          <el-icon><Odometer /></el-icon>
          <template #title>仪表盘</template>
        </el-menu-item>

        <el-sub-menu index="movie" v-if="adminStore.hasPermission('movie:view')">
          <template #title>
            <el-icon><Film /></el-icon>
            <span>影视管理</span>
          </template>
          <el-menu-item index="/movies">电影管理</el-menu-item>
          <el-menu-item index="/directors">导演管理</el-menu-item>
          <el-menu-item index="/actors">演员管理</el-menu-item>
          <el-menu-item index="/schedules" v-if="adminStore.hasPermission('schedule:view')">排片管理</el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="cinema" v-if="adminStore.hasPermission('cinema:view')">
          <template #title>
            <el-icon><OfficeBuilding /></el-icon>
            <span>影院管理</span>
          </template>
          <el-menu-item index="/cinemas">影院列表</el-menu-item>
          <el-menu-item index="/halls">影厅管理</el-menu-item>
        </el-sub-menu>

        <el-menu-item index="/orders" v-if="adminStore.hasPermission('order:view')">
          <el-icon><List /></el-icon>
          <template #title>订单管理</template>
        </el-menu-item>

        <el-menu-item index="/users" v-if="adminStore.hasPermission('user:view')">
          <el-icon><UserFilled /></el-icon>
          <template #title>用户管理</template>
        </el-menu-item>

        <el-sub-menu index="marketing" v-if="adminStore.hasPermission('marketing:view')">
          <template #title>
            <el-icon><Present /></el-icon>
            <span>营销活动</span>
          </template>
          <el-menu-item index="/coupons">优惠券管理</el-menu-item>
          <el-menu-item index="/banners">轮播图管理</el-menu-item>
        </el-sub-menu>

        <el-sub-menu index="system" v-if="adminStore.hasPermission('system:view')">
          <template #title>
            <el-icon><Setting /></el-icon>
            <span>系统管理</span>
          </template>
          <el-menu-item index="/roles" v-if="adminStore.hasPermission('system:role')">角色管理</el-menu-item>
          <el-menu-item index="/permissions" v-if="adminStore.hasPermission('system:role')">权限管理</el-menu-item>
          <el-menu-item index="/admins" v-if="adminStore.hasPermission('system:admin')">管理员账号</el-menu-item>
          <el-menu-item index="/logs">操作日志</el-menu-item>
        </el-sub-menu>
      </el-menu>
    </el-aside>

    <el-container class="main-container">
      <el-header class="header">
        <div class="header-left">
          <el-icon class="collapse-btn" @click="isCollapsed = !isCollapsed">
            <Fold v-if="!isCollapsed" />
            <Expand v-else />
          </el-icon>
          <el-breadcrumb separator="/">
            <el-breadcrumb-item :to="{ path: '/dashboard' }">首页</el-breadcrumb-item>
            <el-breadcrumb-item v-if="route.meta.title !== '仪表盘'">{{ route.meta.title }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>
        <div class="header-right">
          <el-dropdown @command="handleCommand">
            <span class="admin-info">
              <el-avatar :size="32" class="admin-avatar">{{ adminName?.charAt(0) || 'A' }}</el-avatar>
              <span class="admin-name">{{ adminName }}</span>
              <el-icon><ArrowDown /></el-icon>
            </span>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item command="logout">
                  <el-icon><SwitchButton /></el-icon>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <el-main class="content-area">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAdminStore } from '@/store/admin'

const route = useRoute()
const router = useRouter()
const adminStore = useAdminStore()
const isCollapsed = ref(false)

const activeMenu = computed(() => route.path)
const adminName = computed(() => adminStore.adminInfo?.realName || adminStore.adminInfo?.username || '管理员')

const handleCommand = (command) => {
  if (command === 'logout') {
    adminStore.logout()
    router.push('/login')
  }
}
</script>

<style lang="scss" scoped>
@import '@/styles/index.scss';

.main-layout {
  height: 100vh;
}

.sidebar {
  background: $sidebar-bg;
  transition: width 0.3s;
  overflow: hidden;

  .logo-area {
    height: $header-height;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    border-bottom: 1px solid #ffffff1a;

    .logo-icon {
      font-size: 24px;
    }

    .logo-text {
      color: #fff;
      font-size: 16px;
      font-weight: 600;
      white-space: nowrap;
    }
  }

  .sidebar-menu {
    border-right: none;

    :deep(.el-menu-item.is-active) {
      background: $sidebar-active !important;
    }

    :deep(.el-sub-menu__title:hover),
    :deep(.el-menu-item:hover) {
      background: #ffffff1a !important;
    }
  }
}

.main-container {
  flex-direction: column;
}

.header {
  height: $header-height;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  z-index: 10;

  .header-left {
    display: flex;
    align-items: center;
    gap: 16px;

    .collapse-btn {
      font-size: 20px;
      cursor: pointer;
      color: #333;
      transition: color 0.3s;

      &:hover {
        color: $brand-pink;
      }
    }
  }

  .header-right {
    .admin-info {
      display: flex;
      align-items: center;
      gap: 8px;
      cursor: pointer;

      .admin-avatar {
        background: linear-gradient(135deg, $brand-pink, $brand-orange);
      }

      .admin-name {
        font-size: 14px;
        color: #333;
      }
    }
  }
}

.content-area {
  background: $content-bg;
  overflow-y: auto;
}
</style>
