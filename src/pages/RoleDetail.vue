<template>
  <el-row style="margin: 0px 10px;" :gutter="10">

    <el-col style="margin-bottom: 10px;" :span="24">
      <el-button icon="el-icon-d-arrow-left" @click="goBack()" size="mini">返回</el-button>
    </el-col>

    <el-col style="height: calc(100vh - 180px); width: calc(100% - 420px);" :span="12">

      <div style="height: 30px; padding: 2px 0px;">
        <div v-if="showEdit" class="role-carousel-handle">
        <el-upload
          ref="roleUploader"
          class="role-uploader"
          action=""
          :show-file-list="false"
          :auto-upload="false"
          multiple
          :limit="9"
          :on-change="uploadChange">
          <i class="el-icon-upload2" title="上传"></i>
        </el-upload>
        <i
          style="float: right; margin-left: 5px;"
          class="el-icon-close"
          title="删除"
          @click="deleteRoleImg"
        ></i>
        <i
          style="float: right;"
          class="el-icon-sort"
          title="排序"
          @click="sortRoleImg"
        ></i>
      </div>
      </div>

      <el-carousel class="role-carousel" :autoplay="false" indicator-position="outside" trigger="click" arrow="hover" @change="carouselChange">
        <el-carousel-item v-for="(item, index) in (showEdit ? editInfo.imgUrlList : info.imgUrlList)" :key="index" :label="index + 1">
          <el-image class="image" :src="item" fit="contain">
            <template #error>
              <div class="image-slot">
                <i class="el-icon-picture"></i>
              </div>
            </template>
          </el-image>
        </el-carousel-item>
      </el-carousel>
    </el-col>

    <el-col style="width: 420px;" class="role-info-box">
      <el-card class="info-card" v-if="!showEdit">
        <div slot="header">
          <div class="role-name">{{ info.name }}</div>
          <div class="role-jName">{{ info.jName }}</div>
          <div class="role-rate">
            <el-rate
              v-model="info.rate"
              disabled
              :max="10"
              show-score
              text-color="#ff9900"
              score-template="{value}">
            </el-rate>
            <div>
              <span class="rate-text">颜值：{{ info.rate1 }}分</span>
              <span class="rate-text">身材：{{ info.rate2 }}分</span>
              <span class="rate-text">演技：{{ info.rate3 }}分</span>
            </div>
          </div>
        </div>

        <div class="card-body">
          <div class="role-orderName">{{ info.orderName }}</div>
          <div class="role-area">{{ info.area }}</div>
          <div class="role-tag-box">
            <el-tag v-for="item in info.tagList" :key="item" size="mini">{{ item }}</el-tag>
          </div>
          <div class="role-desc">{{ info.description }}</div>
        </div>

        <div class="card-edit" @click="openEdit">
          <i class="el-icon-edit"></i>
        </div>
      </el-card>

      <el-card class="edit-card" v-else>
        <div class="card-body">
          <el-form :model="editInfo" label-width="60px" size="mini">
            <el-form-item label="中文名">
              <el-input v-model="editInfo.name"></el-input>
            </el-form-item>

            <el-form-item label="日本名">
              <el-input v-model="editInfo.jName"></el-input>
            </el-form-item>

            <el-form-item class="rate-form-item" label="评分">
              <div class="rate-slot" slot="label">
                <span>评分</span>
                <el-rate v-model="editInfo.rate" :max="10" disabled text-color="#ff9900" show-score score-template="{value}分" :allow-half="true"></el-rate>
              </div>
              <div class="rate-box">
                <span>颜值</span>
                <el-slider v-model="editInfo.rate1" :max="10" :step="0.1" @change="rateChange"></el-slider>
                <span>{{ editInfo.rate1 }}分</span>
              </div>
              <div class="rate-box">
                <span>身材</span>
                <el-slider v-model="editInfo.rate2" :max="10" :step="0.1" @change="rateChange"></el-slider>
                <span>{{ editInfo.rate2 }}分</span>
              </div>
              <div class="rate-box">
                <span>演技</span>
                <el-slider v-model="editInfo.rate3" :max="10" :step="0.1" @change="rateChange"></el-slider>
                <span>{{ editInfo.rate3 }}分</span>
              </div>
            </el-form-item>

            <el-form-item label="曾用名">
              <el-input v-model="editInfo.orderName"></el-input>
            </el-form-item>

            <el-form-item label="地区">
              <el-radio-group v-model="editInfo.area">
                <el-radio-button label="华夏"></el-radio-button>
                <el-radio-button label="东瀛"></el-radio-button>
                <el-radio-button label="西方"></el-radio-button>
              </el-radio-group>
            </el-form-item>

            <el-form-item label="标签">
              <el-select v-model="editInfo.tagList" multiple placeholder="请选择">
                <el-option
                  v-for="item in roleTagArr"
                  :key="item"
                  :label="item"
                  :value="item">
                </el-option>
              </el-select>
            </el-form-item>

            <el-form-item label="介绍">
              <el-input v-model="editInfo.description" type="textarea" :rows="5"></el-input>
            </el-form-item>

          </el-form>
        </div>

        <div class="card-edit">
          <div class="close-edit" @click="closeEdit">
            <i class="el-icon-back"></i>
          </div>
          <div class="save-edit" @click="saveEdit">
            <i class="el-icon-check"></i>
          </div>
        </div>

      </el-card>

    </el-col>

    <div v-if="roleFileList && roleFileList.length > 0 && !showEdit" style="display: inline-block; width: 100%;">
      <el-col class="type-col" :span="24">
        <i class="el-icon-star-on"></i>
        <span>相关作品</span>
      </el-col>
      <el-col class="movie-col" v-for="(item, i) in roleFileList" :key="i" :xs="8" :sm="8" :md="6" :lg="6" :xl="4" style="margin-top: 10px;">
        <InfoCard :info="item" :movieHeight="movieHeight"></InfoCard>
      </el-col>
    </div>
  </el-row>
</template>

<script>
import { uuid } from '../common/utils';
import fileInfo from '../../electron/data/fileInfo';
import InfoCard from '../components/InfoCard.vue';
import path from 'path-browserify';

export default {
  components: { InfoCard },
  data() {
    return {
      info: { imgUrlList: [], imgList: [] },
      editInfo: { imgUrlList: [], imgList: [], rate: 0, rate1: 0, rate2: 0, rate3: 0 },
      deleteImgPathList: [],
      carouselIndex: 0,
      showEdit: false,
      roleTagArr: ['剧情', '悬疑', '犯罪', '动作', '爱情', '恐怖'],
      // roleTagArr: ['全部', '美腿', '美乳', '演技', '气质', '御姐', '颜值', '可爱'],
      roleFileList: [],
      allRoleList: [],
      saveType: 'edit',
      configData: {},
      movieHeight: 240,
    }
  },
  created() {
    this.roleTagArr = fileInfo.getConfig().roleTagArr?.split(/[，,]/);
    this.allRoleList = fileInfo.getRole();
    this.configData = fileInfo.getConfig()
    if (this.$route.params.type === 'add') {
      this.saveType = 'add';
      this.showEdit = true;
    } else {
      this.saveType = 'edit';
      this.info = JSON.parse(JSON.stringify(this.$route.query))
      this.info.rate = +this.info.rate;
      this.info.rate1 = +this.info.rate1;
      this.info.rate2 = +this.info.rate2;
      this.info.rate3 = +this.info.rate3;
      this.editInfo = JSON.parse(JSON.stringify(this.info))

      const randomIndex = [];
      const highRateList = fileInfo.getData().filter(item => item.roleId === this.info.id).filter(item => item.rate > 8.5);
      // 值得一看展示
      if (highRateList.length < 7) {
        this.roleFileList = JSON.parse(JSON.stringify(highRateList))
      }
      while (randomIndex.length < 6 && highRateList.length > 6) {
        const random = Math.floor(Math.random() * highRateList.length)
        if (!randomIndex.includes(random)) {
          randomIndex.push(random)
          this.roleFileList.push(highRateList[random])
        }
      }
      // this.roleFileList = fileInfo.getData().filter(item => item.roleId === this.info.id).slice(0, 6);
    }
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
  methods: {
    getMovieHeight(height) {
      return Math.ceil(height * 0.5) + 110
    },
    goBack() {
      this.$router.back()
    },
    uploadChange(file) {
      if (this.editInfo.imgUrlList.length > 8) {
        this.$message('最多上传9张图片');
        return
      }
      this.editInfo.imgUrlList.push(URL.createObjectURL(file.raw))
      this.editInfo.imgList.push({
        id: uuid(8),
        name: '',
        path: file.raw.path
      })
      setTimeout(() => {
        this.$refs.roleUploader.clearFiles()
      });
    },
    deleteRoleImg() {
      if (this.editInfo.imgList[this.carouselIndex].name) {
        this.deleteImgPathList.push(this.editInfo.imgUrlList[this.carouselIndex])
        this.editInfo.imgUrlList.splice(this.carouselIndex, 1)
        this.editInfo.imgList.splice(this.carouselIndex, 1)
      } else {
        this.editInfo.imgUrlList.splice(this.carouselIndex, 1)
        this.editInfo.imgList.splice(this.carouselIndex, 1)
      }
    },
    sortRoleImg() {
      if (!this.editInfo.imgList || this.editInfo.imgList.length === 0) {
        this.$message('当前没有图片可排序')
        return
      }
      this.$prompt('请输入需要移入的位置序号', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        inputPattern: /^[1-9]\d*$/,
        inputErrorMessage: '格式不正确'
      }).then(({ value }) => {
        if (value > this.editInfo.imgList.length - 1) {
          this.$message('位置序号不存在');
          return
        }

        const imgList = JSON.parse(JSON.stringify(this.editInfo.imgList))
        const imgArr = imgList.splice(this.carouselIndex, 1)
        imgList.splice(value - 1, 0, imgArr[0])
        this.editInfo.imgList = imgList;

        const imgUrlList = JSON.parse(JSON.stringify(this.editInfo.imgUrlList))
        const urlArr = imgUrlList.splice(this.carouselIndex, 1)
        imgUrlList.splice(value - 1, 0, urlArr[0])
        this.editInfo.imgUrlList = imgUrlList;
      })
    },
    carouselChange(index) {
      this.carouselIndex = index;
    },
    rateChange() {
      const rate = +((this.editInfo.rate1 + this.editInfo.rate2 + this.editInfo.rate3) / 3).toFixed(1)
      this.$set(this.editInfo, 'rate', rate)
    },
    openEdit() {
      this.editInfo = JSON.parse(JSON.stringify(this.info))
      this.showEdit = true;
    },
    closeEdit() {
      this.editInfo = JSON.parse(JSON.stringify(this.info))
      this.showEdit = false;
    },
    // 路径转化
    parsePath(path) {
      if (!path) {
        messageTest = '不能为空！';
        return ''
      } else if (path.indexOf('://') === -1) {
        return path.split(':\\').join(':\\\\').split('\\').join('/')
      } else {
        return path
      }
    },
    saveEdit() {
      this.info = JSON.parse(JSON.stringify(this.editInfo))
      if (this.saveType === 'add') {
        this.info.id = uuid(8)
        const roleData = JSON.parse(JSON.stringify(this.info))
        window.ipc.send('handle', 'saveRoleImg', { roleData: this.info, path: this.configData.roleImagePath })
        this.info.imgList.forEach((item, index) => {
          const imgType = item.path.slice(item.path.lastIndexOf('.'))
          roleData.imgUrlList[index] = 'atom:///' + this.parsePath(path.resolve(this.configData.roleImagePath)) + '/' + `${roleData.name}` + '/' + item.id + `${imgType}`
          roleData.imgList[index].name = this.info.name;
        });
        const data = JSON.parse(JSON.stringify([roleData].concat(this.allRoleList)))
        fileInfo.setRole(data);
        this.showEdit = false;
        this.saveType = 'edit';
        this.allRoleList = fileInfo.getRole();
      } else {
        const data = this.allRoleList.map(item => {
          if (item.id === this.info.id) {
            const roleData = JSON.parse(JSON.stringify(this.info))
            window.ipc.send('handle', 'saveRoleImg', { roleData: this.info, path: this.configData.roleImagePath })
            window.ipc.send('handle', 'deleteRoleImg', { deleteImgPathList: this.deleteImgPathList, path: this.configData.roleImagePath })
            this.info.imgList.forEach((item, index) => {
              const imgType = item.path.slice(item.path.lastIndexOf('.'))
              roleData.imgUrlList[index] = 'atom:///' + this.parsePath(path.resolve(this.configData.roleImagePath)) + '/' + `${roleData.name}` + '/' + item.id + `${imgType}`
              roleData.imgList[index].name = this.info.name;
            });
            return JSON.parse(JSON.stringify(roleData))
          } else {
            return item
          }
        })
        fileInfo.setRole(data);
        this.showEdit = false;
      }
    }
  }
}
</script>

<style lang="less" scoped>
.el-row, .el-col {
  height: 100%;
}
.role-carousel {
  display: inline-block;
  width: 100%;
  height: 100%;
  /deep/ .el-carousel__container {
    height: calc(100% - 60px);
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
}
.role-carousel-handle {
  .role-uploader {
    display: inline-block;
  }
  i {
    border: 1px solid #ccc;
    border-radius: 50%;
    height: 26px;
    width: 26px;
    text-align: center;
    line-height: 26px;
    &:hover {
      background-color: #ecf5ff;
      cursor: pointer;
    }
  }
}
.role-img {
  width: 100%;
  height: 100%;
  display: block;
}
.role-info-box {
  .info-card {
    /deep/ .el-card__body {
      padding: 0px;
    }
    .role-code {
      font-size: 20px;
      font-weight: 600;
      color: #333;
    }
    .role-name {
      font-weight: 600;
      color: #333;
    }
    .role-jName {
      margin-top: 5px;
      color: #999;
    }
    .role-orderName {
      font-size: 14px;
      margin-top: 5px;
      color: #999;
    }
    .role-area {
      margin-top: 10px;
    }
    .role-rate {
      margin-top: 5px;
      .rate-text {
        font-size: 12px;
        color: #ccc;
        padding-right: 15px;
      }
    }
    .card-body {
      padding: 20px;
      .role-tag-box {
        margin-top: 10px;
        .el-tag {
          margin-right: 10px;
        }
      }
      .role-desc {
        margin-top: 10px;
        word-wrap: break-word;
        color: #999;
        font-size: 14px;
      }
    }
    .card-edit {
      height: 40px;
      border-top: 1px solid #eee;
      border-bottom-left-radius: 4px;
      border-bottom-right-radius: 4px;;
      display: flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;
      &:hover {
        background-color: #eee;
      }
    }
  }
}
.edit-card {
  /deep/ .el-card__body {
    padding: 0px;
    .el-form-item {
      margin-bottom: 10px;
    }
    .card-body {
      padding: 15px;
      .el-select, .el-input-number {
        width: 100%;
      }
      .rate-form-item {
        .el-form-item__label {
          display: block;
          width: 100% !important;
          float: unset;
          text-align: left;
          .rate-slot {
            margin-left: 7px;
            display: flex;
            align-items: center;
          }
          .el-rate {
            margin-left: 30px;
            margin-top: 2px;
          }
        }
      }
      .rate-box {
        display: flex;
        align-items: center;
        font-size: 12px;
        color: #8c939d;
        .el-slider {
          width: calc(100% - 60px);
          padding: 0px 20px 0px 30px;
        }
      }
    }
  }
  .card-edit {
    height: 40px;
    border-top: 1px solid #eee;
    border-bottom-left-radius: 4px;
    border-bottom-right-radius: 4px;
    div {
      height: 100%;
      width: calc(50% - 3px);
      display: inline-flex;
      justify-content: center;
      align-items: center;
      cursor: pointer;
    }
    .close-edit {
      &:hover {
        background-color: #eee;
        i {
          color: #e74c3c;
        }
      }
    }
    .save-edit {
      &:hover {
        background-color: #e4f1ff;
        i {
          color: #409eff;
        }
      }
    }
  }
}
.type-col {
  font-size: 20px;
  display: flex;
  align-items: center;
  justify-content: end;
  & > i {
    color: #ff0000;
  }
  & > span {
    margin-right: 15px;
  }
}
</style>