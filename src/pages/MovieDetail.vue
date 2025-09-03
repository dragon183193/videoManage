<template>
  <el-row :gutter="20">

    <el-col style="margin-bottom: 10px;" :span="24">
      <el-button icon="el-icon-d-arrow-left" @click="goBack()" size="mini">返回</el-button>
    </el-col>

    <el-col :span="16">
      <div id="dplayer"></div>
    </el-col>

    <el-col class="video-info-box" :span="8">
      <el-card class="info-card" v-if="!showEdit">
        <div slot="header">
          <div class="video-code">{{ info.code }}</div>
          <div class="video-rate">
            <el-rate
              v-model="info.rate"
              disabled
              :max="10"
              show-score
              text-color="#ff9900"
              score-template="{value}">
            </el-rate>
          </div>
        </div>

        <div class="card-body">
          <div class="video-name">{{ info.name }}</div>
          <div class="video-role" @click="showRoleDetail">{{ getRoleName }}</div>
          <div class="video-area">{{ info.area }}</div>
          <div class="video-tag-box">
            <el-tag v-for="item in info.tagList" :key="item" size="mini">{{ item }}</el-tag>
          </div>
          <div class="info-desc">{{ info.description }}</div>
        </div>

        <div class="card-edit" @click="openEdit">
          <i class="el-icon-edit"></i>
        </div>
      </el-card>

      <el-card class="edit-card" v-else>
        <div class="card-body">
          <el-form :model="editInfo" label-width="40px" size="mini">
            <el-form-item label="番号">
              <el-input v-model="editInfo.code"></el-input>
            </el-form-item>

            <el-form-item label="评分">
              <el-input-number v-model="editInfo.rate" controls-position="right" :min="1" :max="10" :precision="1"></el-input-number>
            </el-form-item>

            <el-form-item label="片名">
              <el-input v-model="editInfo.name"></el-input>
            </el-form-item>

            <el-form-item label="地区">
              <el-radio-group v-model="editInfo.area">
                <el-radio-button label="华夏"></el-radio-button>
                <el-radio-button label="东瀛"></el-radio-button>
                <el-radio-button label="西方"></el-radio-button>
              </el-radio-group>
            </el-form-item>

            <el-form-item label="主演">
              <!-- <el-input v-model="editInfo.role"></el-input> -->
              <el-select v-model="editInfo.role" filterable clearable placeholder="请选择">
                <el-option
                  v-for="item in roleList"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id">
                </el-option>
              </el-select>
            </el-form-item>

            <el-form-item label="标签">
              <el-select v-model="editInfo.tagList" multiple placeholder="请选择">
                <el-option
                  v-for="item in movieTagArr"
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
  </el-row>
</template>

<script>
import DPlayer from 'dplayer';
import fileInfo from '../../electron/data/fileInfo';

export default {
  data() {
    return {
      info: null,
      editInfo: null,
      showEdit: false,
      dp: null,
      movieTagArr: ['剧情', '悬疑', '犯罪', '动作', '爱情', '恐怖'],
      allFileList: [],
      homeFileList: {},
      roleList: [],
    }
  },
  created() {
    this.homeFileList = fileInfo.getHome();
    this.allFileList = fileInfo.getData();
    this.roleList = fileInfo.getRole().concat({ id: 'qita', name: '其他' });
    this.movieTagArr = fileInfo.getConfig().movieTagArr?.split(/[，,]/);
    if (this.$route.query) {
      this.info = JSON.parse(JSON.stringify(this.$route.query))
      this.editInfo = JSON.parse(JSON.stringify(this.info))
    }
    setTimeout(() => {
      this.dp = new DPlayer({
        container: document.getElementById('dplayer'),
        video: {
          url: 'atom:///' + this.info.path,
          pic: this.info.imgUrl
        },
      });
    });
  },
  computed: {
    getRoleName() {
      const data = this.roleList.find(e => e.id === this.info.roleId)
      return data ? data.name : ''
    },
  },
  methods: {
    goBack() {
      this.$router.back()
    },
    showRoleDetail() {
      const data = this.roleList.find(e => e.id === this.info.roleId)
      this.$router.push({ name: 'roleDetail', query: data, params: { type: 'edit' } })
    },
    openEdit() {
      this.editInfo = JSON.parse(JSON.stringify(this.info))
      this.showEdit = true;
    },
    closeEdit() {
      this.editInfo = JSON.parse(JSON.stringify(this.info))
      this.showEdit = false;
    },
    saveEdit() {
      this.info = JSON.parse(JSON.stringify(this.editInfo))
      if (!this.$route.params.type || this.$route.params.type === 'all') {
        const data = this.allFileList.map(item => {
          if (item.id === this.info.id) {
            return JSON.parse(JSON.stringify(this.info))
          } else {
            return item
          }
        })
        fileInfo.setData(data);
      } else if (this.$route.params.type === 'home') {
        const data = this.homeFileList.look.map(item => {
          if (item.id === this.info.id) {
            return JSON.parse(JSON.stringify(this.info))
          } else {
            return item
          }
        })
        fileInfo.setHome({
          look: data
        });
      }
      
      this.showEdit = false;
    }
  }
}
</script>

<style lang="less" scoped>
#dplayer {
  height: 60vh;
}
.el-row, .el-col {
  height: 100%;
}
.video-info-box {
  .info-card {
    /deep/ .el-card__body {
      padding: 0px;
    }
    .video-code {
      font-size: 20px;
      font-weight: 600;
      color: #333;
    }
    .video-name {
      font-weight: 600;
      color: #333;
    }
    .video-role {
      margin-top: 10px;
      &:hover {
        color: #409eff;
        text-decoration: underline;
        cursor: pointer;
      }
    }
    .video-area {
      margin-top: 10px;
    }
    .video-rate {
      margin-top: 10px;
    }
    .card-body {
      padding: 20px;
      .video-tag-box {
        margin-top: 10px;
        .el-tag {
          margin-right: 10px;
        }
      }
      .info-desc {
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
</style>