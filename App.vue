<script>
  import store from '@/store'
  export default {
    onLaunch: function() {
      console.log('App Launch')
      store.initLocation()
    },
    onShow: function() {
      console.log('App Show')
    },
    onHide: function() {
      console.log('App Hide')
    }
  }
</script>

<style lang="scss">
  page {
    background-color: $page-bg;
    font-family: -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Helvetica, 'PingFang SC', 'Microsoft YaHei', Arial, sans-serif;
    font-size: 28rpx;
    color: $text-primary;
    line-height: 1.6;
  }

  view, text, image {
    box-sizing: border-box;
  }

  image {
    will-change: transform;
  }

  image[lazy-load] {
    background: #f5f5f5;
  }

  .page-container {
    min-height: 100vh;
    background-color: $page-bg;
  }

  .flex-row {
    display: flex;
    flex-direction: row;
    align-items: center;
  }

  .flex-col {
    display: flex;
    flex-direction: column;
  }

  .flex-center {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .flex-between {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .flex-1 {
    flex: 1;
  }

  .text-ellipsis {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  .gradient-btn {
    background: $gradient-buy-btn;
    color: #FFFFFF;
    border: none;
    border-radius: $radius-buy-btn;
    text-align: center;
    font-weight: bold;
  }

  .gradient-btn-wish {
    background: $gradient-wish-btn;
    color: #FFFFFF;
    border: none;
    border-radius: $radius-buy-btn;
    text-align: center;
    font-weight: bold;
  }

  .card {
    background-color: $card-bg;
    border-radius: $radius-card;
    box-shadow: $shadow-card;
    padding: 24rpx;
    margin: $card-spacing $page-padding;
  }

  .section-title {
    font-size: 32rpx;
    font-weight: bold;
    color: $text-primary;
  }

  .section-more {
    font-size: 24rpx;
    color: $text-tertiary;
  }

  .page-enter-active, .page-leave-active {
    transition: all 0.3s ease;
  }
  .page-enter {
    transform: translateX(100%);
  }
  .page-leave-to {
    transform: translateX(-30%);
    opacity: 0.5;
  }
</style>
