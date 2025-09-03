<template>
  <el-card class="info-card" :body-style="{ padding: '0px', height: movieHeight + 'px' }">

    <el-image class="image" :src="info.imgUrl" fit="contain" @click.native="openDetail">
      <template #error>
        <div class="image-slot">
          <i class="el-icon-picture"></i>
        </div>
      </template>
    </el-image>

    <div style="padding: 8px">
      <div class="header">
        <div class="header-name">{{ info.name }}</div>
        <div class="header-rate">{{ info.rate }}分</div>
      </div>

      <div class="body">{{ info.role }}</div>

      <div class="footer">
        <div class="footer-tag" v-if="info.tagList && info.tagList.length > 0">
          <el-tag type="info" size="mini" v-for="item in info.tagList" :key="item">{{ item }}</el-tag>
        </div>
        <div v-else style="color: #999;">暂无标签</div>
      </div>
    </div>
  </el-card>
</template>

<script lang="js">
import fileInfo from '../../electron/data/fileInfo'
export default {
  props: {
    info: {
      type: Object,
      default: {
        imgUrl: 'https://shadow.elemecdn.com/app/element/hamburger.9cf7b091-55e9-11e9-a976-7f4d0b07eef6.png',
        name: '肖申克的救赎',
        rate: 9.8,
        role: '弗兰克~肖恩',
        tagList: ['剧情', '犯罪', '悬疑', '动作', '剧情', '犯罪', '悬疑', '动作'],
        description: ''
      }
    },
    movieHeight: {
      type: Number,
      default: 240
    },
    type: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      url: 'https://shadow.elemecdn.com/app/element/hamburger.9cf7b091-55e9-11e9-a976-7f4d0b07eef6.png',
      allFileList: [],
      imgUrl: '',
    }
  },
  created() {
    this.imgUrl = fileInfo.getConfig().imagePath;
  },
  methods: {
    openDetail() {
      this.$emit('setMovieSearchData');
      this.$router.push({ name: 'movieDetail', query: this.info, params: { type: this.type } })
    },
    clickClass(value) {
      this.activeCalss = value
    },
  },
  computed: {
    getUrl() {
      const url = this.imgUrl.replace(':\\', '://').replace(/\\/g, '/')
      return 'atom:///' + url + '/' + this.info.code  + '.jpg'
    },
  },
}
</script>

<style lang="less" scoped>
.info-card {
  margin: 5px 10px;
  border-radius: 5px;
}
.image {
  width: 100%;
  height: calc(100% - 110px);
  display: block;
  object-fit: cover;
  cursor: pointer;

  /deep/ .image-slot {
    display: flex;
    justify-content: center;
    align-items: center;
    width: 100%;
    height: 130px;
    background: #f5f7fa;
    color: #909399;
    font-size: 30px;
  }
}

.header {
  height: 20px;
  display: flex;

  .header-name {
    overflow: hidden;
    line-height: 18px;
    text-overflow: ellipsis;
    white-space: pre;
    flex: 1;
  }

  .header-rate {
    float: right;
    font-size: 12px;
    color: #999;
    white-space: pre;
  }
}

.body {
  height: 14px;
  font-size: 12px;
  color: #999;
  margin-top: 5px;
  margin-left: 1px;
}

.footer {
  width: 100%;
  height: 50px;
  display: flex;
  align-items: center;
  margin-top: 4px;
}

.footer-tag>.el-tag {
  margin-right: 4px;
  margin-top: 4px;
}
</style>