<template>
  <el-row style="margin: 0px 10px;">
    <el-col class="tag-col" :span="24">
      <div style="z-index: 1;">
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
      <div style="position: absolute; width: 100%; margin-top: 96px;">
        <el-button
          type="primary"
          size="mini"
          @click="addRole"
        >新增</el-button>
        <el-radio-group style="display: inline-block; float: right;" v-model="showDelete" size="mini">
          <el-radio-button :label="false">隐藏</el-radio-button>
          <el-radio-button :label="true">删除</el-radio-button>
        </el-radio-group>
      </div>
    </el-col>

    <el-col class="role-col" v-for="(item, i) in searchRoleList" :key="i" :xs="8" :sm="8" :md="8" :lg="6" :xl="6" style="margin: 5px 0px; display: flex;">
      <RoleCard :role="item" :roleHeight="roleHeight" @setRoleSearchData="setRoleSearchData"></RoleCard>
      <div v-if="showDelete" class="delete-button" @click="deleteRole(item)">x</div>
    </el-col>

    <el-col style="text-align: end;">
      <Pagination :page="page" @pageChange="pageChange"></Pagination>
    </el-col>

  </el-row>
</template>

<script>
import fileInfo from '../../electron/data/fileInfo';
import RoleCard from '../components/RoleCard.vue';
import Pagination from '../components/Pagination.vue';
export default {
  components: { RoleCard, Pagination },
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
      rateRange: [8, 10],
      showDelete: false,
      searchValue: '',
      allRoleList: [],
      allSearchRoleList: [],
      searchRoleList: [],
      page: {
        pageNum: 1,
        pageSize: 10,
        total: 20,
      },
      roleHeight: 180
    }
  },
  created() {
    this.allRoleList = fileInfo.getRole();
    this.allFilterType.type.itemArr = ['全部'].concat(fileInfo.getConfig().roleTagArr?.split(/[，,]/) || [])
    this.init()
    this.pageChange()
  },
  mounted() {
    this.$nextTick(() => {
      const that = this;
      const width = document.querySelector('.role-col')?.clientWidth
      that.$set(this, 'roleHeight', that.getRoleHeight(width))
      window.onresize = () => {
        const width = document.querySelector('.role-col')?.clientWidth
        that.$set(this, 'roleHeight', that.getRoleHeight(width))
      }
    })
  },
  destroyed() {
    window.onresize = null;
  },
  methods: {
    getRoleHeight(width) {
      return Math.ceil(width * 0.3) + 50
    },
    init() {
      const roleSearchData = localStorage.getItem('roleSearchData');
      if (roleSearchData) {
        const data = JSON.parse(roleSearchData)
        this.searchValue = data.searchValue;
        this.$set(this, 'page', data.page)
        this.rateRange = data.rateRange;
        this.allFilterType.area.active = data.areaActive;
        this.allFilterType.type.active = data.typeActive;
        localStorage.removeItem('roleSearchData')
      }
      if (this.$route.query) {
        this.searchValue = this.$route.query.searchValue;
      }
      if (this.searchValue) {
        const orderName = item.orderName ? item.orderName.split(/[，,]/) : [];
        this.allSearchRoleList = this.allRoleList.filter(item => {
          const name = item.name.indexOf(this.searchValue) !== -1
          const jName = item.jName.indexOf(this.searchValue) !== -1
          const order = orderName.some(e => item.orderName.indexOf(e) !== -1)
          return name || jName || order
        })
      } else {
        this.allSearchRoleList = this.allRoleList
      }
    },
    activeTag(item, tag) {
      item.active = tag;
      this.pageChange()
    },
    rateChange() {
      this.pageChange()
    },
    pageChange() {
      const data = this.allSearchRoleList.filter(item => {
        const areaActive = this.allFilterType.area.active;
        const typeActive = this.allFilterType.type.active;
        const area = item.area === areaActive || areaActive === '全部'
        const type = item.tagList?.includes(typeActive) || typeActive === '全部'
        const rate = item.rate >= this.rateRange[0] && item.rate <= this.rateRange[1]
        return area && type && rate
      })
      const num = this.page.pageNum
      const size = this.page.pageSize
      this.searchRoleList = data.slice((num - 1) * size, num * size)
      this.page.total = data.length
    },
    addRole() {
      this.setRoleSearchData()
      this.$router.push({ name: 'roleDetail', params: { type: 'add' } })
    },
    setRoleSearchData() {
      const roleSearchData = JSON.stringify({
        searchValue: this.searchValue,
        rateRange: this.rateRange,
        page: this.page,
        areaActive: this.allFilterType.area.active,
        typeActive: this.allFilterType.type.active
      })
      localStorage.setItem('roleSearchData', roleSearchData)
    },
    deleteRole(item) {
      const data = this.allRoleList.filter(e => e.id !== item.id)
      fileInfo.setRole(data)
      this.allRoleList = fileInfo.getRole()
      window.ipc.send('handle', 'deleteRoleImg', { deleteImgPathList: item.imgUrlList})
      this.init()
      this.pageChange()
      // this.page.total = this.allSearchRoleList.length;
    },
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
.delete-button {
  // position: absolute;
  // margin-top: 10px;
  // margin-left: 263px;
  border: 1px solid #999;
  height: 14px;
  width: 13px;
  text-align: center;
  line-height: 10px;
  background-color: red;
  color: white;
}
</style>