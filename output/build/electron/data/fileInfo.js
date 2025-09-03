"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
let fileList = [];
let roleInfo = [];
let configData = {
    filePath: '',
    movieImagePath: '',
    roleImagePath: '',
    movieTagArr: '',
    roleTagArr: '',
};
let homeFileList;
exports.default = {
    setData(data) {
        fileList = data;
    },
    getData() {
        return fileList;
    },
    setRole(data) {
        roleInfo = data;
    },
    getRole() {
        return roleInfo;
    },
    setConfig(data) {
        configData = data;
    },
    getConfig() {
        return configData;
    },
    setHome(data) {
        homeFileList = data;
    },
    getHome() {
        return homeFileList;
    }
};
