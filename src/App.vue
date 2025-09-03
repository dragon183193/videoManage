<template>
  <div id="app-content">
    <header class="app-header">
      <el-row style="margin: 10px 0px;">
        <el-col :span="1"></el-col>
        <el-col :span="10">
          <el-input
            class="app-search"
            v-model="searchValue"
            size="large"
            suffix-icon="el-icon-search"
            @keyup.enter.native="searchFile"
          >
          <el-select
            style="width: 100px;"
            v-model="searchType"
            slot="prepend"
            placeholder="搜索影片或女优">
            <!-- <el-option label="1" value="1"></el-option>
            <el-option label="2" value="2"></el-option> -->
            <el-option label="影片" value="movie"></el-option>
            <el-option label="女优" value="role"></el-option>
          </el-select>
          </el-input>
        </el-col>
        <el-col :span="8" :offset="4" class="app-class">
          <span :class="{ 'active-class': activeCalss === '/' }" @click="clickClass('/')">首页</span>
          <!-- <span :class="{ 'active-class': activeCalss === '/movieSearch' }" @click="clickClass('movieSearch')">影片</span> -->
          <!-- <span :class="{ 'active-class': activeCalss === '/roleSearch' }" @click="clickClass('/roleSearch')">日本</span> -->
          <span :class="{ 'active-class': activeCalss === '/roleSearch' }" @click="clickClass('/roleSearch')">555</span>
          <!-- <span :class="{ 'active-class': activeCalss === '/roleSearch' }" @click="clickClass('roleSearch')">女优</span> -->
          <!-- <span :class="{ 'active-class': activeCalss === '/roleSearch' }" @click="clickClass('roleSearch')">国产</span>
          <span :class="{ 'active-class': activeCalss === '/roleSearch' }" @click="clickClass('roleSearch')">欧美</span>
          <span :class="{ 'active-class': activeCalss === '/roleSearch' }" @click="clickClass('roleSearch')">女优</span> -->
          <span :class="{ 'active-class': activeCalss === '/config' }" @click="clickClass('/config')">配置</span>
        </el-col>
      </el-row>
    </header>

    <main class="app-main">
      <!-- <keep-alive v-if="$route.path === '/search'">
        <router-view></router-view>
      </keep-alive>
      <router-view v-else></router-view> -->
      <router-view :key="$route.fullPath"></router-view>
    </main>
  </div>
</template>


<script>
import fileInfo from '../electron/data/fileInfo';
export default {
  data() {
    return {
      activeCalss: '/',
      searchType: 'movie',
      searchValue: '',
      loading: null
    }
  },
  created() {
    this.eventListener()
    window.ipc.send('handle', 'getLocalData')
    this.$router.beforeEach((to, from, next) => {
      if (to.path === '/movieDetail' || to.path === '/roleDetail') {
        this.activeCalss = ''
      }
      if (['/movieSearch', '/roleSearch', '/'].includes(to.path)) {
        this.activeCalss = to.path
      }
      next()
    })
  },
  methods: {
    searchFile() {
      this.activeCalss = ''
      if (this.searchType === 'movie') {
        this.$router.push({ name: 'movieSearch', query: { searchValue: this.searchValue } })
      } else {
        this.$router.push({ name: 'roleSearch', query: { searchValue: this.searchValue } })
      }
    },
    clickClass(value) {
      if (this.activeCalss !== value) {
        this.activeCalss = value
        this.$router.push({ path: value })
      }
    },
    initRandom(fileList) {
      const randomIndex = {
        carousel: [],
        look: []
      }
      const homeFileList = {
        carousel: [],
        look: [],
      }

      let topRateList = [];
      let highRateList = [];

      fileList.forEach(item => {
        if (item.rate > 9 || item.rate === 9) {
          topRateList.push(item)
        } else if (item.rate > 8.5) {
          highRateList.push(item)
        }
      });

      // 轮播图展示
      if (topRateList.length < 6) {
        homeFileList.carousel = JSON.parse(JSON.stringify(topRateList))
      }
      while (randomIndex.carousel.length < 6 && topRateList.length > 5) {
        const random = Math.floor(Math.random() * topRateList.length)
        if (!randomIndex.carousel.includes(random)) {
          randomIndex.carousel.push(random)
          homeFileList.carousel.push(topRateList[random])
        }
      }
      if (fileList.length < 6) {
        homeFileList.carousel = JSON.parse(JSON.stringify(fileList))
      }

      // 值得一看展示
      if (highRateList.length < 13) {
        homeFileList.look = JSON.parse(JSON.stringify(highRateList))
      }
      while (randomIndex.look.length < 12 && highRateList.length > 12) {
        const random = Math.floor(Math.random() * highRateList.length)
        if (!randomIndex.look.includes(random)) {
          randomIndex.look.push(random)
          homeFileList.look.push(highRateList[random])
        }
      }
      if (fileList.length < 13) {
        homeFileList.look = JSON.parse(JSON.stringify(fileList))
      } else if (highRateList.length === 0) {
        homeFileList.look = JSON.parse(JSON.stringify(fileList.slice(0, 13)))
      }
      return homeFileList
    },
    eventListener() {
      window.ipc.on('log', (event, data) => {
        console.log(data)
      })
      window.ipc.on('initLoading', (event, data) => {
        this.loading = this.$loading({ text: '慢慢加载中' })
      })
      window.ipc.on('closeLoading', (event, data) => {
        this.loading.close()
      })
      window.ipc.on('message', (event, data) => {
        if (data) {
          this.$notify.info({
            title: '消息',
            message: data
          });
        }
      })
      window.ipc.on('updateFileInfo', (event, data) => {
        fileInfo.setHome(this.initRandom(data))
        fileInfo.setData(data)
      })
      window.ipc.on('beforeQuitGetFileInfo', (event, data) => {
        window.ipc.send('handle', 'saveAllInfo', { fileInfo: fileInfo.getData(), roleInfo: fileInfo.getRole() })
      })
      window.ipc.on('sendLocalData', (event, data) => {
        fileInfo.setHome(this.initRandom(data.list))
        fileInfo.setData(data.list)
        fileInfo.setRole(data.role)
        fileInfo.setConfig(data.config)
      })
    }
  }
}
</script>

<style lang="less" scoped>
#app-content {
  width: 100%;
  height: 100%;
}

.app-main {
  padding-top: 70px;
  padding-bottom: 10px;
  // max-width: 1280px;
}

.app-header {
  position: fixed;
  z-index: 9;
  width: 100%;
  background: #d6e8ff33;
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  box-shadow: inset 0 0 6px rgba(255, 255, 255, 0.2);
}

.app-search {
  /deep/ .el-icon.el-input__icon {
    font-size: 30px;
    color: #3498db;

    &:hover {
      cursor: pointer;
    }
  }

  /deep/ .el-input__wrapper {
    border-radius: 20px;

    .el-input__inner {
      font-size: 20px;
    }
  }
}

.app-class {
  display: flex;

  span {
    flex: 1;
    text-align: center;
    font-size: 20px;
    line-height: 40px;
  }

  span:hover {
    cursor: pointer;
    color: #3498db;
  }

  span.active-class::after {
    content: '';
    display: block;
    width: 80%;
    margin-left: 10%;
    border-radius: 4px;
    height: 4px;
    background: #3498db;
  }
}
</style>