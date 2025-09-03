<template>
  <div class="config-box">
    <el-form label-position="top" :model="configData" size="mini">
      <span style="font-size: 12px; color: #999;">(支持相对路径，./为当前项目下)</span>
      <el-form-item label="文件读取路径">
        <el-input v-model="configData.filePath"></el-input>
        <el-upload
          style="display: inline-block; margin-right: 10px;"
          action="x"
          :show-file-list="false"
          :limit="1"
          :multiple="false"
          :auto-upload="false"
          :on-change="uploadChange">
          <el-button type="primary" @click="importJsonData()">导入数据</el-button>
        </el-upload>
        <el-button type="primary" @click="exportJsonData()">导出数据</el-button>
        <el-button class="form-button" type="primary" @click="updateReadFileData()">更新读取</el-button>
        <el-button class="form-button" type="primary" @click="coverReadFileData()">覆盖读取</el-button>
      </el-form-item>

      <el-form-item label="资源图片保存路径">
        <el-input v-model="configData.movieImagePath"></el-input>
        <div v-if="showProgress" class="progress-box">
          <div class="progress-content">
            <el-progress :percentage="percentage"></el-progress>
            <span>总计：{{ fileList.length }}</span>
            <span style="color: #67c23a;">
              <i class="el-icon-tickets" @click="openDetailDialog('success')"></i>
              成功：{{ successList.length }}
            </span>
            <span style="color: #bc1126;">
              <i class="el-icon-tickets" @click="openDetailDialog('fail')"></i>
              失败：{{ this.failList.length }}
            </span>
          </div>
        </div>
        <el-button class="form-button" type="primary" @click="updateImagePath()">更新路径</el-button>
        <el-button class="form-button" type="primary" @click="queryImage()">开始获取</el-button>
      </el-form-item>

      <el-form-item label="角色图片保存路径">
        <el-input v-model="configData.roleImagePath"></el-input>
      </el-form-item>

      <el-form-item label="影片标签配置(以逗号分隔)">
        <el-input v-model="configData.movieTagArr" type="textarea"></el-input>
      </el-form-item>

      <el-form-item label="女优标签配置(以逗号分隔)">
        <el-input v-model="configData.roleTagArr" type="textarea"></el-input>
      </el-form-item>

      <el-form-item label="">
        <div style="text-align: center;">
          <el-button type="primary" @click="saveConfig()">保存</el-button>
        </div>
      </el-form-item>
    </el-form>
  </div>
</template>

<script>
import { saveAs } from 'file-saver'
import fileInfo from '../../electron/data/fileInfo'
export default {
  data() {
    return {
      configData: {
        filePath: '',
        movieImagePath: '',
        roleImagePath: '',
        movieTagArr: '',
        roleTagArr: '',
      },
      fileList: [],
      successList: [],
      failList: [],
      percentage: 0,
      showProgress: false,
    }
  },
  created() {
    this.fileList = fileInfo.getData()
    this.configData = fileInfo.getConfig()

    this.eventListener();
  },
  methods: {
    eventListener() {
      window.ipc.on('updateDownloadStatus', (event, data) => {
        if (data.status === 1) {
          this.successList.push(data.code)
        } else {
          this.failList.push(data.code)
        }
        this.percentage = ((this.successList.length + this.failList.length) / this.fileList.length * 100).toFixed(0)
      })
    },
    openDetailDialog(type) {
      const title = type === 'success' ? '获取成功' : '获取失败';
      const arr = type === 'success' ? this.successList : this.failList;
      const content = arr.map(item => `<p>${item}</p>`).join('')
      this.$alert(content, title, {
        dangerouslyUseHTMLString: true
      });
    },
    uploadChange(file) {
      var reader = new FileReader();
      reader.onload = function(e) {
        window.ipc.send('handle', 'importJsonData', JSON.parse(e.target.result))
      }
      reader.readAsText(file.raw);
    },
    exportJsonData() {
      const data = fileInfo.getData()
      const blob = new Blob([JSON.stringify(data)], { type: 'application/json' })
      saveAs(blob, "文件信息.json");
    },
    coverReadFileData() {
      this.$confirm('确认读取文件吗？将会覆盖现有数据！', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        window.ipc.send('handle', 'coverReadFileInfo', this.configData)
      })
    },
    updateReadFileData() {
      this.$confirm('确认读取文件吗？会自动更新相同编码数据！', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        window.ipc.send('handle', 'updateReadFileInfo', this.configData)
      })
    },
    queryImage() {
      this.$confirm('确认获取图片吗？不会覆盖现有图片', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.fileList = fileInfo.getData()
        this.success = 0;
        this.fail = 0;
        this.showProgress = true;
        window.ipc.send('handle', 'getImage', this.configData.movieImagePath)
      })
    },
    updateImagePath() {
      this.$confirm('确认更新影片的图片路径吗？', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        window.ipc.send('handle', 'updateImagePath', this.configData.movieImagePath)
      })
    },
    saveConfig() {
      window.ipc.send('handle', 'saveConfig', this.configData)
    }
  }
}
</script>

<style lang="less" scoped>
.config-box {
  width: 70%;
  margin-left: 15%;
  .form-button {
    float: right;
    margin-right: 5px;
    margin-top: 5px;
  }
}
.progress-box {
  width: calc(100% - 200px);
  display: inline-block;
  .progress-content {
    height: 40px;
    display: flex;
    justify-content: center;
    align-items: center;
    font-size: 12px;
    .el-progress {
      width: calc(100% - 200px);
    }
    .el-icon-tickets:hover {
      cursor: pointer;
      color: #999;
    }
    & > span {
      margin-left: 10px;
    }
  }
}
</style>