"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createAppMenu = void 0;
const electron_1 = require("electron");
function createAppMenu() {
    const AppMenu = [
        // 在mac上,第一个自定义menuItem的label会被应用名覆盖
        //此label会被package.json打包配置中的 `build.productName = ‘后台管理’` 覆盖
        {
            id: "1",
            label: "开发",
            submenu: [
                {
                    id: "1-1",
                    label: "检查元素",
                    click(m, window, e) {
                        window?.webContents.openDevTools();
                    },
                },
            ],
        },
    ];
    /** 创建菜单 */
    const appMenu = electron_1.Menu.buildFromTemplate(AppMenu);
    return appMenu;
}
exports.createAppMenu = createAppMenu;
