<template>
  <div>
    <el-carousel
      v-if="homeFileList.carousel.length > 4"
      class="home-carousel"
      height="100%"
      :interval="500000"
      indicator-position="none"
      trigger="click"
      type="card">
      <el-carousel-item v-for="item in homeFileList.carousel" :key="item.id">
        <el-image class="image" :src="item.imgUrl" fit="cover">
          <template #error>
            <div class="image-slot">
              <i class="el-icon-picture"></i>
            </div>
          </template>
        </el-image>
        <div class="image-info">
          <el-tag v-for="item in item.tagList" :key="item.id" class="info-tag" type="info">{{ item }}</el-tag>
          <div class="info-name">{{ item.name }}</div>
        </div>
      </el-carousel-item>
    </el-carousel>

    <!-- v-for="(fileList, i) in homeFileList" :key="i" -->
    <el-row class="type-row">
      <el-col class="type-col" :span="24">
        <i class="el-icon-warning"></i>
        <span>值得一看</span>
      </el-col>
      <el-col class="movie-col" v-for="(item, i) in homeFileList.look" :key="i" :xs="8" :sm="8" :md="6" :lg="6" :xl="4" style="margin-top: 10px;">
        <InfoCard :info="item" :movieHeight="movieHeight" type="home"></InfoCard>
      </el-col>
    </el-row>
  </div>
</template>

<script>
import InfoCard from '../components/InfoCard.vue';
import fileInfo from '../../electron/data/fileInfo';
export default {
  components: { InfoCard },
  data() {
    return {
      url: '../../public/vite.svg',
      allFileList: [],
      homeFileList: {
        look: []
      },
      movieHeight: 240
    }
  },
  created() {
    this.init();
  },
  mounted() {
    setTimeout(() => {
      const that = this;
      const width = document.querySelector('.movie-col')?.clientWidth
      that.$set(this, 'movieHeight', that.getMovieHeight(width))
      window.onresize = () => {
        const width = document.querySelector('.movie-col')?.clientWidth
        that.$set(this, 'movieHeight', that.getMovieHeight(width))
      }
    });
  },
  destroyed() {
    window.onresize = null;
  },
  beforeRouteEnter(to, from, next) {
    next()
  },
  methods: {
    getMovieHeight(height) {
      return Math.ceil(height * 0.5) + 110
    },
    init() {
      this.homeFileList = fileInfo.getHome();
      this.allFileList = fileInfo.getData();
    },
    clickClass(value) {
      this.activeCalss = value
    }
  }
}
</script>

<style lang="less" scoped>
.home-carousel {
  margin: 0px 10px;
  height: 280px;
}

.image {
  width: 100%;
  height: 100%;
  border-radius: 5px;
  /deep/ .image-slot {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 100%;
    background: #f5f7fa;
    color: #909399;
    font-size: 30px;
  }
}
.image-info {
  position: absolute;
  top: 65%;
  left: 10%;
  .info-name {
    font-size: 20px;
    font-weight: 600;
    color: white;
  }
  .info-tag {
    background-color: rgba(0,0,0,.5);
    color: white;
    border: unset;
    padding: 0px 6px;
    margin-bottom: 5px;
  }
}
.type-row {
  margin-top: 20px;
}
.type-col {
  font-size: 30px;
  display: flex;
  align-items: center;
  margin-left: 10px;
  & > i {
    color: #ff0000;
  }
  & > span {
    margin-left: 5px;
  }
}
</style>