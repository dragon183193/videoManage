<template>
  <el-card class="role-card" :body-style="{ padding: '0px', height: roleHeight + 'px', display: 'flex' }">
    <el-image class="image" :src="imgUrl" fit="contain" @click.native="openDetail">
      <template #error>
        <div class="image-slot">
          <i class="el-icon-picture"></i>
        </div>
      </template>
    </el-image>
    <div class="role-info">
      <div class="role-name">{{ role.name }}</div>
      <div class="role-japan">{{ role.rbName }}</div>
      <div class="role-rate">{{ role.rate }}</div>
      <div class="footer">
        <div class="footer-tag" v-if="role.tagList && role.tagList.length > 0">
          <el-tag type="info" size="mini" v-for="item in role.tagList" :key="item">{{ item }}</el-tag>
        </div>
        <div v-else style="color: #999; font-size: 12px;">暂无标签</div>
      </div>
      <div class="role-description">{{ role.description }}</div>
    </div>
  </el-card>
</template>

<script>
import fileInfo from '../../electron/data/fileInfo';
export default {
  name: 'RoleCard',
  props: {
    role: {
      type: Object,
      default: {
        imgUrl: 'https://shadow.elemecdn.com/app/element/hamburger.9cf7b091-55e9-11e9-a976-7f4d0b07eef6.png',
        name: '英雄龙面授课',
        rate: 9,
        rbName: '英雄龙面授课阿萨德我完全',
        orderName: '',
        area: '',
        tagList: ['剧情', '犯罪', '悬疑', '动作', '剧情', '犯罪', '悬疑', '动作'],
        description: '',
      }
    },
    roleHeight: {
      type: Number,
      default: 180
    },
  },
  data() {
    return {
      imgUrl: '',
      configData: {},
    }
  },
  created() {
    this.configData = fileInfo.getConfig()
    window.ipc.send('handle', 'getPathResolve', this.configData.roleImagePath)
    window.ipc.on('pathResolve', (event, data) => {
      console.log(data);
      this.imgUrl = 'atom:///' + data + '/' + this.role.imgUrlList[0];
    })
  },
  methods: {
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
    openDetail() {
      this.$emit('setRoleSearchData');
      this.$router.push({ name: 'roleDetail', query: this.role, params: { type: 'edit' } })
    },
  },
}
</script>

<style lang="less" scoped>
.role-card {
  width: calc(100% - 14px);
  border-radius: 5px;
  .image {
    width: calc(100% - 170px);
    height: 100%;
    padding-left: 5px;
    cursor: pointer;
  }
  .role-info {
    width: 160px;
    padding: 8px;
    .role-name {
      word-break: break-all;
      font-weight: 600;
      color: #333;
      font-size: 14px;
    }
    .role-japan {
      font-size: 12px;
      color: #999;
    }
    .role-rate {
      margin: 5px 0px;
      color: #f7ba2a;
    }
    .role-description {
      font-size: 12px;
      color: #999;
      word-wrap: break-word;
      display: -webkit-box;
      -webkit-line-clamp: 4;
      -webkit-box-orient: vertical;
    }
  }
}
.footer {
  width: 100%;
  display: flex;
  align-items: center;
  margin-bottom: 4px;
}

.footer-tag > .el-tag {
  height: 16px;
  padding: 0 3px;
  line-height: 16px;
  margin-right: 4px;
  margin-top: 4px;
}
</style>