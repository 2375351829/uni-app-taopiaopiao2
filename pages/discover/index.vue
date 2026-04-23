<template>
  <view class="page-discover">
    <view class="discover-header">
      <text class="header-title">发现</text>
    </view>
    <scroll-view scroll-y class="discover-scroll">
      <view class="section">
        <view class="section-header">
          <text class="section-title">影评精选</text>
        </view>
        <view class="review-list">
          <view class="review-card" v-for="(item, idx) in reviewList" :key="idx" @tap="onReviewTap(item)">
            <image class="review-cover" :src="item.cover" mode="aspectFill" lazy-load />
            <view class="review-info">
              <text class="review-title text-ellipsis">{{ item.title }}</text>
              <text class="review-author text-ellipsis">{{ item.author }}</text>
              <view class="review-stats">
                <text class="stat-item">{{ item.likes }} 赞</text>
                <text class="stat-item">{{ item.comments }} 评论</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="section">
        <view class="section-header">
          <text class="section-title">热门话题</text>
        </view>
        <view class="topic-list">
          <view class="topic-item" v-for="(item, idx) in topicList" :key="idx" @tap="onTopicTap(item)">
            <text class="topic-rank">{{ idx + 1 }}</text>
            <text class="topic-title text-ellipsis">{{ item.title }}</text>
            <text class="topic-heat">{{ item.heat }}</text>
          </view>
        </view>
      </view>

      <view class="section">
        <view class="section-header">
          <text class="section-title">影视资讯</text>
        </view>
        <view class="news-list">
          <view class="news-card" v-for="(item, idx) in newsList" :key="idx" @tap="onNewsTap(item)">
            <view class="news-info">
              <text class="news-title text-ellipsis-2">{{ item.title }}</text>
              <text class="news-source">{{ item.source }} · {{ item.time }}</text>
            </view>
            <image v-if="item.cover" class="news-cover" :src="item.cover" mode="aspectFill" lazy-load />
          </view>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      loading: false,
      reviewList: [
        { cover: '/static/still_photos/飞驰人生3_剧照1.jpg', title: '飞驰人生3：速度与激情的完美收官', author: '影评人小王', likes: 2341, comments: 156 },
        { cover: '/static/still_photos/惊蛰无声_剧照1.jpg', title: '惊蛰无声：谍战片的新标杆', author: '电影观察者', likes: 1892, comments: 98 },
        { cover: '/static/still_photos/镖人风起大漠_剧照1.jpg', title: '镖人：国漫改编的诚意之作', author: '漫迷阿杰', likes: 1567, comments: 78 }
      ],
      topicList: [
        { title: '2025暑期档你最期待哪部电影？', heat: '2.3万讨论' },
        { title: '飞驰人生3票房破30亿', heat: '1.8万讨论' },
        { title: '国产科幻片崛起之路', heat: '9600讨论' },
        { title: '惊蛰无声演技大赏', heat: '7800讨论' },
        { title: '影院观影礼仪讨论', heat: '5200讨论' }
      ],
      newsList: [
        { title: '2025五一档票房创新高，总票房突破15亿', source: '猫眼电影', time: '2小时前', cover: '/static/banners/banner_五一档特惠.jpg' },
        { title: '韩寒导演飞驰人生3口碑票房双丰收', source: '新浪娱乐', time: '5小时前', cover: '/static/still_photos/飞驰人生3_剧照1.jpg' },
        { title: '易烊千玺新片惊蛰无声首映获好评', source: '腾讯娱乐', time: '1天前', cover: '' }
      ]
    }
  },
  onLoad() {
  },
  onPullDownRefresh() {
    setTimeout(() => {
      uni.stopPullDownRefresh()
    }, 1000)
  },
  methods: {
    onReviewTap(item) {
      uni.showToast({ title: '影评详情开发中', icon: 'none' })
    },
    onTopicTap(item) {
      uni.showToast({ title: '话题详情开发中', icon: 'none' })
    },
    onNewsTap(item) {
      uni.showToast({ title: '资讯详情开发中', icon: 'none' })
    }
  }
}
</script>

<style lang="scss" scoped>
.page-discover {
  min-height: 100vh;
  background: $page-bg;
  display: flex;
  flex-direction: column;
  height: 100vh;
}
.discover-header {
  background: #FFFFFF;
  padding: 20rpx 30rpx;
  border-bottom: 1rpx solid $card-border;
}
.header-title {
  font-size: 36rpx;
  font-weight: bold;
  color: $text-primary;
}
.discover-scroll {
  width: 100%;
  flex: 1;
}
.section {
  background: $card-bg;
  margin-top: 20rpx;
  padding: 24rpx 0;
}
.section-header {
  padding: 0 $page-padding;
  margin-bottom: 20rpx;
}
.section-title {
  font-size: 32rpx;
  font-weight: bold;
  color: $text-primary;
}
.review-list {
  padding: 0 $page-padding;
}
.review-card {
  display: flex;
  flex-direction: row;
  margin-bottom: 24rpx;
  padding-bottom: 24rpx;
  border-bottom: 1rpx solid $card-border;
}
.review-card:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}
.review-cover {
  width: 200rpx;
  height: 130rpx;
  border-radius: $radius-tag;
  flex-shrink: 0;
  margin-right: 20rpx;
}
.review-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.review-title {
  font-size: 28rpx;
  font-weight: bold;
  color: $text-primary;
}
.review-author {
  font-size: 24rpx;
  color: $text-secondary;
  margin-top: 8rpx;
}
.review-stats {
  display: flex;
  margin-top: 8rpx;
}
.stat-item {
  font-size: 22rpx;
  color: $text-tertiary;
  margin-right: 24rpx;
}
.topic-list {
  padding: 0 $page-padding;
}
.topic-item {
  display: flex;
  align-items: center;
  padding: 20rpx 0;
  border-bottom: 1rpx solid $card-border;
}
.topic-item:last-child {
  border-bottom: none;
}
.topic-rank {
  width: 48rpx;
  font-size: 28rpx;
  font-weight: bold;
  color: $brand-pink;
  text-align: center;
}
.topic-item:nth-child(n+4) .topic-rank {
  color: $text-tertiary;
}
.topic-title {
  flex: 1;
  font-size: 28rpx;
  color: $text-primary;
  margin: 0 16rpx;
}
.topic-heat {
  font-size: 22rpx;
  color: $text-tertiary;
  flex-shrink: 0;
}
.news-list {
  padding: 0 $page-padding;
}
.news-card {
  display: flex;
  flex-direction: row;
  margin-bottom: 24rpx;
  padding-bottom: 24rpx;
  border-bottom: 1rpx solid $card-border;
}
.news-card:last-child {
  border-bottom: none;
  margin-bottom: 0;
  padding-bottom: 0;
}
.news-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  margin-right: 20rpx;
}
.news-title {
  font-size: 28rpx;
  color: $text-primary;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.news-source {
  font-size: 22rpx;
  color: $text-tertiary;
  margin-top: 8rpx;
}
.news-cover {
  width: 180rpx;
  height: 120rpx;
  border-radius: $radius-tag;
  flex-shrink: 0;
}
</style>
