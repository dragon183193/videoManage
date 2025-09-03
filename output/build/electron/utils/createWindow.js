"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createWindow = void 0;
const electron_1 = require("electron");
const path = __importStar(require("path"));
/**
 * packages.json,script中通过cross-env NODE_ENV=production设置的环境变量
 * 'production'|'development'
 */
const NODE_ENV = process.env.NODE_ENV;
/** 创建窗口方法 */
function createWindow() {
    /**
     * https://segmentfault.com/a/1190000040174074
     *
     * 这里的path就是本地文件的地址，
     * 当你赋值之后发现图片并不能加载，
     * 会报一个net::ERR_UNKNOWN_URL_SCHEME的错误，
     * 这是由于直接添加本地路径的话，
     * 加载文件实际上是通过file://协议进行加载的
     * 我们需要对这个本地路径进行处理，让其不通过file://协议加载，那么如何实现呢？
     * 我们可以通过protocol模块来注册自定义协议并拦截现有协议请求，
     * 比如我们实现一个atom://协议加载音乐文件进行播放：
     * 原来呢我们是直接赋值类似于C:\Users\Administrator\Downloads\1.png，
     * 我们在这个路径上加上atom:///变为atom:///C:\Users\Administrator\Downloads\1.png(mac同理，atom是一样的)，
     * 当匹配到atom时，就会拦截这个协议请求，返回一个本地路径。
     * 这里需要注意的一点是如果我们的路径有中文名，
     * 那么获取的url是encodeURI编码后的，
     * 我们在callback回调时需要用decodeURI进行解码。
     */
    electron_1.app.whenReady().then(() => {
        // 这个需要在app.ready触发之后使用
        electron_1.protocol.registerFileProtocol("atom", (request, callback) => {
            const url = request.url.substr(7);
            callback(decodeURI(path.normalize(url)));
        });
    });
    // 生成窗口实例
    const Window = new electron_1.BrowserWindow({
        minWidth: 512,
        minHeight: 288,
        width: 1024, // * 指定启动app时的默认窗口尺寸
        height: 576, // * 指定启动app时的默认窗口尺寸
        frame: true, // * app边框(包括关闭,全屏,最小化按钮的导航栏) @false: 隐藏
        // transparent: true, // * app 背景透明
        hasShadow: false, // * app 边框阴影
        show: true, // 启动窗口时隐藏,直到渲染进程加载完成「ready-to-show 监听事件」 再显示窗口,防止加载时闪烁
        resizable: true, // 修改窗口尺寸
        title: '艺术',
        icon: path.join(__dirname, '../../../../art.ico'),
        webPreferences: {
            sandbox: true,
            // 加载脚本
            preload: path.join(__dirname, "../preload.js"),
        },
    });
    Window.setAspectRatio(16 / 9);
    // 启动窗口时隐藏,直到渲染进程加载完成「ready-to-show 监听事件」 再显示窗口,防止加载时闪烁
    // Window.once("ready-to-show", () => {
    //   Window.show(); // 显示窗口
    // });
    Window.on("close", (e) => {
        e.preventDefault();
        Window.webContents.send("beforeQuitGetFileInfo");
    });
    // * 主窗口加载外部链接
    // 开发环境,加载vite启动的vue项目地址
    if (NODE_ENV === "development") {
        Window.loadURL("http://localhost:9000/");
    }
    else {
        Window.loadURL(path.join(__dirname, '../../../dist/index.html'));
    }
}
exports.createWindow = createWindow;
