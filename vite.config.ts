import { defineConfig } from "vite";
import { createVuePlugin } from "vite-plugin-vue2";
import path, { resolve } from "path";

export default defineConfig({
    base: './', // * 打包相对路径,否则electron加载index.html时找不到css,js文件
    // publicPath: './',
    define: {
        'process': import.meta,
    },
    plugins: [
        createVuePlugin(),
    ],
    build: {
        outDir: 'output/dist'
    },
    // css: {
    //     // 预处理器配置项
    //     preprocessorOptions: {
    //         less: {
    //             modifyVars: {
    //                 hack: `true; @import (reference) "${path.resolve("src/assets/index.less")}";`,
    //             },
    //             javascriptEnabled: true,
    //         },
    //     },
    // },
    server: {
        strictPort: true,
        host: true, // 0.0.0.0
        port: 9000, // 指定启动端口
        proxy: {
            "/api": {
                target: "https://javdb521.com",
                changeOrigin: true,
                secure: false,
                headers: {
                    //header设置
                    Referer: "https://javdb521.com", //referer
                    Origin: "https://javdb521.com/",
                },
            },
        },
    },
});
