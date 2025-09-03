<template>
  <el-pagination
    :current-page.sync="page.pageNum"
    :page-size.sync="page.pageSize"
    :page-sizes="[10, 20, 50, 100]"
    :background="true"
    layout="prev, pager, next, total, sizes, jumper, slot"
    :total="page.total"
    @size-change="pageChange2"
    @current-change="pageChange"
  ></el-pagination>
</template>

<script>
export default {
  props: {
    page: {
      type: Object,
      default: {
        pageNum: 1,
        pageSize: 10,
        total: 20,
      }
    }
  },
  data() {
    return {
    }
  },
  created() {
    console.log(this.page);
  },
  methods: {
    pageChange(pageNum) {
      this.page.pageNum = pageNum;
      this.$emit('pageChange')
    },
    pageChange2(pageSize) {
      this.page.pageSize = pageSize;
      this.$emit('pageChange')
    }
  }
}
</script>