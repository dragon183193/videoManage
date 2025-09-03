<template>
  <el-row :gutter="10">
    <el-col v-for="item in fileList" :xs="8" :sm="8" :md="6" :lg="6" :xl="4" style="margin-top: 10px;">
      <InfoCard :info="item"></InfoCard>
    </el-col>
  </el-row>

  <el-row style="margin: 20px; display: flex; justify-content: end;">
    <Pagination :page="page" @pageChange="pageChange"></Pagination>
  </el-row>
</template>

<script>
import Pagination from '../components/Pagination.vue'
export default {
  components: { Pagination },
  data() {
    return {
      allFileList: [],
      fileList: [],
      page: {
        pageNum: 1,
        pageSize: 10,
        total: 20,
      }
    }
  },
  methods: {
    pageChange() {
      const num = this.page.pageNum
      const size = this.page.pageSize
      this.fileList = this.allFileList.slice((num - 1) * size, num * size)
    }
  }
}
</script>

<style lang="less" scoped>
</style>