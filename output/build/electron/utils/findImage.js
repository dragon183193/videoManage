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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const axios_1 = __importDefault(require("axios"));
const superagent_1 = __importDefault(require("superagent"));
const cheerio_1 = __importDefault(require("cheerio"));
/**
 * 根据本地文件名获取图片
 *
 * 所需插件命令：
 * npm install axios cheerio 或者 yarn add axios cheerio
 *
 * @type {string}
 */
// 网站的基本URL
const baseUrl = "https://javdb.com/search?q=";
//正则过滤名称
const regex = /([A-Za-z0-9-]+)(?![\w-])/g;
// 读取本地文件夹下的文件名称
function findImage(filePath, imagePath, fileList, event) {
    if (!fileList || fileList.length === 0) {
        const index = 0;
        fs.readdir(filePath, async (err, files) => {
            if (err) {
                console.error("读取文件夹时出错：", err);
            }
            files.forEach(async (item, index) => {
                // 构建完整的URL
                const match = item.match(regex);
                if (match && match.length > 0) {
                    await setTimeout(async () => {
                        const code = match[0];
                        const fileUrl = `${baseUrl}${code}`;
                        downloadImage(code, fileUrl, imagePath, fileList, event);
                    }, 200 * index);
                }
            });
        });
    }
    else {
        fileList.forEach(async (item, index) => {
            await setTimeout(async () => {
                const code = item.code;
                const fileUrl = `${baseUrl}${code}`;
                if (code) {
                    downloadImage(code, fileUrl, imagePath, fileList, event);
                }
            }, 200 * index);
        });
    }
}
exports.default = findImage;
async function downloadImage(code, fileUrl, imagePath, fileList, event) {
    try {
        // 发送HTTP请求获取HTML内容
        const response = await superagent_1.default.get(fileUrl);
        const html = response.text;
        //解析HTML
        const $ = cheerio_1.default.load(html);
        const movieListDiv = $(".movie-list");
        const firstImgElement = movieListDiv.find(".cover img").first();
        const imgSrc = firstImgElement.attr("src");
        if (imgSrc) {
            // 构建本地文件保存路径
            const imgFileName = `${code}.jpg`;
            const localFilePath = path.join(imagePath, imgFileName);
            // 下载图片并保存到本地
            (0, axios_1.default)({ method: "get", url: imgSrc, responseType: "stream", }).then((response) => {
                const writer = fs.createWriteStream(localFilePath);
                response.data.pipe(writer);
                writer.on("finish", () => {
                    event.sender.send("updateDownloadStatus", { status: 1, code: code });
                });
                writer.on("error", (err) => {
                    event.sender.send("updateDownloadStatus", { status: 0, code: code });
                });
            });
        }
        else {
            event.sender.send("updateDownloadStatus", { status: 0, code: code });
        }
    }
    catch (error) {
        event.sender.send("updateDownloadStatus", { status: 0, code: code });
    }
}
