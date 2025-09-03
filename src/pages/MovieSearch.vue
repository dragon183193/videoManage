<template>
  <el-row>
    <el-col class="tag-col" :span="24">
      <div>
        <div class="tag-box" v-for="item in allFilterType" :key="item.name">
          <span>{{ item.name }}：</span>
          <el-tag
            v-for="tag in item.itemArr"
            :key="tag"
            effect="plain"
            :class="item.active === tag ? 'active-tag' : ''"
            @click="activeTag(item, tag)"
          >{{ tag }}</el-tag>
        </div>
        <div style="display: flex; align-items: center; height: 32px; margin-bottom: 10px;">
          <span style="white-space: pre;">评分：</span>
          <span style="white-space: pre; color: #999;">8分</span>
          <el-slider
            style="display: inline-block; width: calc(100% - 100px); margin: 0px 20px;"
            v-model="rateRange"
            range
            :step="0.1"
            :min="8"
            :max="10"
            @change="rateChange"
          ></el-slider>
          <span style="white-space: pre; color: #999;">10分</span>
        </div>
      </div>
    </el-col>

    <el-col class="movie-col" v-for="(item, i) in searchFileList" :key="i" :xs="8" :sm="8" :md="6" :lg="6" :xl="4" style="margin-top: 10px;">
      <InfoCard :info="item" :movieHeight="movieHeight" @setMovieSearchData="setMovieSearchData"></InfoCard>
    </el-col>

    <el-col style="text-align: end;">
      <Pagination :page="page" @pageChange="pageChange"></Pagination>
    </el-col>
  </el-row>
</template>

<script>
import InfoCard from '../components/InfoCard.vue';
import Pagination from '../components/Pagination.vue';
import fileInfo from '../../electron/data/fileInfo';

export default {
  components: { InfoCard, Pagination },
  data() {
    return {
      allFilterType: {
        area: {
          active: '全部',
          name: '地区',
          itemArr: ['全部', '华夏', '东瀛', '西方'],
        },
        type: {
          active: '全部',
          name: '类型',
          itemArr: ['全部'],
        }
      },
      searchValue: '',
      allFileList: [],
      allSearchFileList: [],
      searchFileList: [],
      allRoleList: [],
      page: {
        pageNum: 1,
        pageSize: 10,
        total: 20,
      },
      rateRange: [6, 10],
      movieHeight: 240,
    }
  },
  created() {
    this.allFileList = fileInfo.getData();
    this.allFilterType.type.itemArr = ['全部'].concat(fileInfo.getConfig().movieTagArr?.split(/[，,]/) || [])
    const movieSearchData = localStorage.getItem('movieSearchData');
    if (movieSearchData) {
        const data = JSON.parse(movieSearchData)
        this.searchValue = data.searchValue;
        this.$set(this, 'page', data.page)
        this.rateRange = data.rateRange;
        this.allFilterType.area.active = data.areaActive;
        this.allFilterType.type.active = data.typeActive;
        localStorage.removeItem('movieSearchData')
      }
    if (this.$route.query) {
      this.searchValue = this.$route.query.searchValue;
    }
    if (this.searchValue) {
      this.allSearchFileList = this.allFileList.filter(item => {
        const name = item.name.indexOf(this.searchValue) !== -1
        const code = item.code.indexOf(this.searchValue) !== -1
        const role = item.role.indexOf(this.searchValue) !== -1
        return name || code || role
      })
    } else {
      this.allSearchFileList = this.allFileList
    }
    this.pageChange()
  },
  mounted() {
    this.$nextTick(() => {
      const that = this;
      const width = document.querySelector('.movie-col')?.clientWidth
      that.$set(this, 'movieHeight', that.getMovieHeight(width))
      window.onresize = () => {
        const width = document.querySelector('.movie-col')?.clientWidth
        that.$set(this, 'movieHeight', that.getMovieHeight(width))
      }
    })
  },
  destroyed() {
    window.onresize = null;
  },
  methods: {
    getMovieHeight(height) {
      return Math.ceil(height * 0.5) + 110
    },
    activeTag(item, tag) {
      item.active = tag;
      this.pageChange()
    },
    setMovieSearchData() {
      const movieSearchData = JSON.stringify({
        searchValue: this.searchValue,
        page: this.page,
        rateRange: this.rateRange,
        areaActive: this.allFilterType.area.active,
        typeActive: this.allFilterType.type.active
      })
      localStorage.setItem('movieSearchData', movieSearchData)
    },
    rateChange() {
      this.pageChange()
    },
    pageChange() {
      const data = this.allSearchFileList.filter(item => {
        const areaActive = this.allFilterType.area.active;
        const typeActive = this.allFilterType.type.active;
        const area = item.area === areaActive || areaActive === '全部'
        const type = item.tagList?.includes(typeActive) || typeActive === '全部'
        const rate = item.rate >= this.rateRange[0] && item.rate <= this.rateRange[1]
        return area && type && rate
      })
      const num = this.page.pageNum
      const size = this.page.pageSize
      this.searchFileList = data.slice((num - 1) * size, num * size)
      this.page.total = data.length
    }
  },
}
</script>

<style lang="less" scoped>
.tag-col {
  display: flex;
  justify-content: center;
  .tag-box {
    margin: 10px 0px;
  }
  .el-tag {
    border-color: transparent;
    color: #101010f2;
    background-color: transparent;
    margin: 0px 10px;
    &:hover {
      cursor: pointer;
      background-color: #409eff;
      color: #fff;
      border-color: #409eff;
    }
  }
  .active-tag {
    background-color: #409eff;
    color: #fff;
    border-color: #409eff;
  }
}
</style>