<template>
  <div class="page-container dashboard">
    <div class="stat-cards">
      <div class="stat-card" v-for="item in statCards" :key="item.label">
        <div class="stat-icon" :style="{ background: item.gradient }">
          <el-icon :size="28"><component :is="item.icon" /></el-icon>
        </div>
        <div class="stat-info">
          <div class="stat-value">{{ item.value }}</div>
          <div class="stat-label">{{ item.label }}</div>
        </div>
      </div>
    </div>

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="16">
        <div class="chart-card">
          <h3>近7天票房趋势</h3>
          <div ref="lineChartRef" style="height: 320px;"></div>
        </div>
      </el-col>
      <el-col :span="8">
        <div class="chart-card">
          <h3>影片类型分布</h3>
          <div ref="pieChartRef" style="height: 320px;"></div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" style="margin-top: 20px;">
      <el-col :span="12">
        <div class="chart-card">
          <h3>热门影片排行</h3>
          <el-table :data="topMovies" stripe size="small" style="width: 100%">
            <el-table-column type="index" label="#" width="50" />
            <el-table-column prop="title" label="影片名称" />
            <el-table-column prop="rating" label="评分" width="80">
              <template #default="{ row }">
                <span style="color: #F977A6; font-weight: 600;">{{ row.rating }}</span>
              </template>
            </el-table-column>
            <el-table-column prop="boxOffice" label="票房(万)" width="120">
              <template #default="{ row }">
                {{ (row.boxOffice / 10000).toFixed(0) }}
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-col>
      <el-col :span="12">
        <div class="chart-card">
          <h3>各影片票房对比</h3>
          <div ref="barChartRef" style="height: 320px;"></div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import * as echarts from 'echarts'
import { getDashboard, getMovies } from '@/api'

const lineChartRef = ref(null)
const pieChartRef = ref(null)
const barChartRef = ref(null)
const topMovies = ref([])

const dashboard = ref({ todayBoxOffice: 0, todayOrders: 0, totalUsers: 0, totalMovies: 0 })

const statCards = computed(() => [
  { label: '今日票房', value: `¥${((dashboard.value.todayBoxOffice || 0) / 10000).toFixed(2)}万`, icon: 'Money', gradient: 'linear-gradient(135deg, #F977A6, #FF8C00)' },
  { label: '今日订单', value: dashboard.value.todayOrders || 0, icon: 'List', gradient: 'linear-gradient(135deg, #409EFF, #53a8ff)' },
  { label: '总用户数', value: dashboard.value.totalUsers || 0, icon: 'UserFilled', gradient: 'linear-gradient(135deg, #67C23A, #85ce61)' },
  { label: '影片总数', value: dashboard.value.totalMovies || 0, icon: 'Film', gradient: 'linear-gradient(135deg, #E6A23C, #ebb563)' }
])

const mockTrend = () => {
  const days = []
  const values = []
  for (let i = 6; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    days.push(`${d.getMonth() + 1}/${d.getDate()}`)
    values.push(Math.floor(Math.random() * 500 + 200))
  }
  return { days, values }
}

onMounted(async () => {
  try {
    const res = await getDashboard()
    dashboard.value = res.data
  } catch (e) { /* use default */ }

  try {
    const res = await getMovies({ page: 1, pageSize: 100 })
    topMovies.value = (res.data.list || [])
      .filter(m => m.status === 2 && m.box_office > 0)
      .sort((a, b) => b.box_office - a.box_office)
      .slice(0, 10)
  } catch (e) { /* ignore */ }

  const trend = mockTrend()

  const lineChart = echarts.init(lineChartRef.value)
  lineChart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: trend.days, boundaryGap: false },
    yAxis: { type: 'value', name: '票房(万)' },
    series: [{
      name: '票房',
      type: 'line',
      smooth: true,
      data: trend.values,
      areaStyle: { color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: 'rgba(249,119,166,0.4)' }, { offset: 1, color: 'rgba(249,119,166,0.05)' }]) },
      lineStyle: { color: '#F977A6', width: 3 },
      itemStyle: { color: '#F977A6' }
    }]
  })

  const genreMap = {}
  topMovies.value.forEach(m => {
    (m.genres || '').split(',').forEach(g => {
      const t = g.trim()
      if (t) genreMap[t] = (genreMap[t] || 0) + 1
    })
  })
  const pieData = Object.entries(genreMap).map(([name, value]) => ({ name, value }))

  const pieChart = echarts.init(pieChartRef.value)
  pieChart.setOption({
    tooltip: { trigger: 'item' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      data: pieData.length ? pieData : [{ name: '暂无数据', value: 1 }],
      emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.5)' } },
      label: { formatter: '{b}: {d}%' },
      color: ['#F977A6', '#FF8C00', '#409EFF', '#67C23A', '#E6A23C', '#909399', '#7c3aed', '#06b6d4']
    }]
  })

  const barChart = echarts.init(barChartRef.value)
  const barMovies = topMovies.value.slice(0, 6)
  barChart.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'category', data: barMovies.map(m => m.title.length > 4 ? m.title.slice(0, 4) + '…' : m.title) },
    yAxis: { type: 'value', name: '票房(万)' },
    series: [{
      type: 'bar',
      data: barMovies.map(m => (m.box_office / 10000).toFixed(0)),
      itemStyle: {
        borderRadius: [4, 4, 0, 0],
        color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [{ offset: 0, color: '#F977A6' }, { offset: 1, color: '#FF8C00' }])
      }
    }]
  })

  window.addEventListener('resize', () => {
    lineChart.resize()
    pieChart.resize()
    barChart.resize()
  })
})
</script>

<style lang="scss" scoped>
@import '@/styles/index.scss';

.stat-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
}

.stat-card {
  background: #fff;
  border-radius: 8px;
  padding: 24px;
  display: flex;
  align-items: center;
  gap: 16px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  transition: transform 0.3s, box-shadow 0.3s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  }

  .stat-icon {
    width: 56px;
    height: 56px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #fff;
    flex-shrink: 0;
  }

  .stat-info {
    .stat-value {
      font-size: 24px;
      font-weight: 700;
      color: #303133;
    }

    .stat-label {
      font-size: 13px;
      color: #909399;
      margin-top: 4px;
    }
  }
}

.chart-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);

  h3 {
    font-size: 16px;
    color: #303133;
    margin-bottom: 16px;
    font-weight: 600;
  }
}
</style>
