"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
// 创建窗口方法
const createWindow_1 = require("./utils/createWindow");
const menu_1 = require("./utils/menu");
const fileOperation_1 = require("./utils/fileOperation"); // 新增
(0, fileOperation_1.onHandle)();
const NODE_ENV = process.env.NODE_ENV;
electron_1.app.on("ready", () => {
    (0, createWindow_1.createWindow)(); // 创建窗口
    // 通常在 macOS 上，当点击 dock 中的应用程序图标时，如果没有其他打开的窗口，那么程序会重新创建一个窗口。
    electron_1.app.on("activate", () => electron_1.BrowserWindow.getAllWindows().length === 0 && (0, createWindow_1.createWindow)());
    if (NODE_ENV === "development") {
        electron_1.Menu.setApplicationMenu((0, menu_1.createAppMenu)());
    }
    else {
        electron_1.Menu.setApplicationMenu(null);
    }
});
// 除了 macOS 外，当所有窗口都被关闭的时候退出程序。 macOS窗口全部关闭时,dock中程序不会退出
electron_1.app.on("window-all-closed", () => {
    process.platform !== "darwin" && electron_1.app.quit();
});
