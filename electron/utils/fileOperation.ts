import { BrowserWindow, ipcRenderer, ipcMain } from "electron";
import * as fs from "fs";
import * as path from "path";
import moment from "moment";
import findImage from "./findImage";
import { uuid } from "../../src/common/utils";
import axios from "axios";
import superagent from 'superagent'
// const superagent = require('@types/superagent')


let fileList: any[] = [];

let roleList: any[] = [];

let newFileList: any[] = [];

let messageTest: string = '';

function pathJoin(filePath) {
  return path.join(__dirname, filePath)
}

export function onHandle() {
  
  ipcMain.on("handle", async (event, name, data) => {
    /**
     * 通过BrowserWindow.fromWebContents方法拿到window实例
     * event.sender 是发送消息的WebContents实例
     */
    const window: Electron.BrowserWindow | null = BrowserWindow.fromWebContents(event.sender);
    
    event.sender.send("initLoading");
    messageTest = '操作成功！';
    try {

      // 导入数据
      if (name === 'importJsonData') {
        await wirteFileInfoSync(data);
      }

      // 覆盖读取数据
      if (name === "coverReadFileInfo") {
        fileList.length = 0;
        const filePath = parsePath(path.resolve(data.filePath))
        console.log(filePath);
        if (filePath) {
          await readFileInfoSync(filePath, 'cover', data.movieImagePath);
          await wirteFileInfoSync(fileList);
          event.sender.send("updateFileInfo", fileList);
        }
      }

      // 更新读取数据
      if (name === "updateReadFileInfo") {
        newFileList.length = 0;
        const filePath = parsePath(path.resolve(data.filePath))
        if (filePath) {
          await readFileInfoSync(filePath, 'update', data.movieImagePath);
          fileList = fileList.concat(newFileList)
          await wirteFileInfoSync(fileList);
          event.sender.send("updateFileInfo", fileList);
        }
      }
  
      // 获取本地数据
      if (name === "getLocalData") {
        const list = await fs.readFileSync(pathJoin("../data/filePath.json"), "utf-8");
        const role = await fs.readFileSync(pathJoin("../data/roleInfo.json"), "utf-8");
        const config = await fs.readFileSync(pathJoin("../data/configData.json"), "utf-8");
        fileList = list ? JSON.parse(list) : []
        roleList = role ? JSON.parse(role) : []
        event.sender.send("sendLocalData", {
          list: fileList,
          role: roleList,
          config: config ? JSON.parse(config) : {},
        });

      }
  
      // 保存数据
      if (name === "saveAllInfo") {
        fileList = data.fileInfo;
        roleList = data.roleInfo;
        await wirteFileInfoSync(fileList);
        await wirteRoleInfoSync(roleList)
        window?.destroy();
      }
  
      // 查询图片
      if (name === "getImage") {
        const imagePath = parsePath(data)
        if (imagePath) {
          messageTest = '获取中'
          findImage('', imagePath, fileList, event);
        }
        // superagent.get('https://javdb.com/search?q=bgn-069').then(res => {
        //   console.log(JSON.stringify(res))
        //   event.sender.send("log", JSON.stringify(res));
        // })
      }

      // 更新影片的图片路径
      if (name === 'updateImagePath') {
        const imagePath = parsePath(path.resolve(data))
        fileList.forEach(item => {
          const index = item.name.lastIndexOf('.');
          const movieName = index === -1 ? item.name : item.name.substring(0, index);
          item.imgUrl = 'atom:///' + parsePath(path.resolve(imagePath)) + '/' + movieName + '.jpg'
        })
        await wirteFileInfoSync(fileList);
        event.sender.send("updateFileInfo", fileList);
      }

      // 保存女优图片
      if (name === "saveRoleImg") {
        downloadImg(data.roleData, data.path)
      }

      // 删除图片
      if (name === 'deleteRoleImg') {
        messageTest = '';
        data.deleteImgPathList.forEach(item => {
          if (fs.existsSync(item.slice(8))) {
            fs.unlinkSync(item.slice(8))
          }
        });
      }
  
      // 保存配置
      if (name === "saveConfig") {
        // ipcRenderer.send('frame')
        wirteConfigSync(data);
      }

      // 保存配置
      if (name === "getPathResolve") {
        event.sender.send("pathResolve", parsePath(path.resolve(data)));
      }


    } catch (error) {
      console.log(error);
      messageTest = JSON.stringify(error)
    }


    event.sender.send("message", messageTest);
    event.sender.send("closeLoading");

  });
}

// 路径转化
function parsePath(path) {
  if (!path) {
    messageTest = '不能为空！';
    return ''
  } else if (path.indexOf('://') === -1) {
    return path.split(':\\').join(':\\\\').split('\\').join('/')
  } else {
    return path
  }
}

// 下载图片
function downloadImg(data, imagePath) {
  // 下载图片并保存到本地
  data.imgList.forEach(item => {
    const imgFileName = `${item.id}.jpg`;
    const folderPath = path.join(path.resolve(imagePath), `${data.name}`)
    const localFilePath = path.join(folderPath, imgFileName);
    if (!fs.existsSync(folderPath)) {
      fs.mkdirSync(folderPath)
    }
    if (!fs.existsSync(localFilePath)) {
      fs.copyFileSync(item.path, localFilePath)
    }
  })
}

// 循环读取文件
function readFileInfoSync(filePath, type, imagePath) {
  const allPath = fs.readdirSync(filePath);
  allPath.forEach((e) => {
    const info = fs.statSync(filePath + "/" + e);
    if (info.isDirectory()) {
      readFileInfoSync(filePath + "/" + e, type, imagePath);
    } else {
      const index = e.lastIndexOf('.');
      const name = e.substring(0, index);
      const path = filePath + '/' + e;
      const roleName = filePath.substring(filePath.lastIndexOf('/'))
      const role = roleList.find(item => {
        const arr = [item.name. item.jName].concat(item.orderName ? item.orderName.split(/[，,]/) : [])
        return arr.includes(roleName)
      })
      // 覆盖读取
      if (type === 'cover') {
        fileList.push({
          id: uuid(8),
          name: name,
          area: '东瀛',
          type: '真实',
          code: name,
          imgUrl: 'atom:///' + parsePath(imagePath) + '/' + name + '.jpg',
          rate: 0,
          roleId: role ? role.id : '',
          tagList: [],
          description: '',
          isExit: true,
          path: path,
          date: moment(new Date()).format('YYYY-MM-DD HH:mm:ss')
        });
      } else {
        // 更新读取，查找是否存在code和当前文件一致的文件信息
        const find = fileList.find(item => item.name === name || item.code === name)
        // 当文件存在且文件路径和数据不一致时新增文件信息
        if (find && find.path !== path) {
          try {
            fs.accessSync(find.path);
            newFileList.push({
              id: uuid(8),
              name: name,
              area: '东瀛',
              type: '真实',
              code: name,
              imgUrl: 'atom:///' + parsePath(imagePath) + '/' + name + '.jpg',
              rate: 0,
              roleId: role ? role.id : '',
              tagList: [],
              description: '',
              isExit: true,
              path: path,
              date: moment(new Date()).format('YYYY-MM-DD HH:mm:ss')
            });
          } catch (err) {
            find.name = name
            find.code = name
            find.path = path
            find.isExit = false
          }
        } else if (!find) {
          // 如果文件不存在，则直接新增
          newFileList.push({
            id: uuid(8),
            name: name,
            area: '东瀛',
            type: '真实',
            code: name,
            imgUrl: '',
            rate: 0,
            role: '未知',
            tagList: [],
            description: '',
            isExit: true,
            path: path,
            date: moment(new Date()).format('YYYY-MM-DD HH:mm:ss')
          });
        }
      }
    }
  });
}

function wirteFileInfoSync(fileListData) {
  return fs.writeFileSync(pathJoin("../data/filePath.json"), JSON.stringify(fileListData));
}

function wirteRoleInfoSync(roleListData) {
  return fs.writeFileSync(pathJoin("../data/roleInfo.json"), JSON.stringify(roleListData));
}

function wirteConfigSync(data) {
  fs.writeFileSync(pathJoin("../data/configData.json"), JSON.stringify(data));
}