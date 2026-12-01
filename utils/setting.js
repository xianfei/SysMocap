/**
 *  Global Settings Utility
 *
 *  @usage import by ```const {getSettings,globalSettings,saveSettings} = require("../utils/setting.js")```
 *
 *  A part of SysMocap, open sourced under Mozilla Public License 2.0
 *
 *  https://github.com/xianfei/SysMocap
 *
 *  xianfei 2022.3
 */

const storage = require("electron-localstorage");
var remote = require("@electron/remote");
storage.setStoragePath(remote.getGlobal("storagePath").jsonPath);

var currentVer = 0.5;

// Liquid Glass exists only on macOS 26+ (Tahoe) -> default the setting ON there,
// OFF on older macOS / other platforms. (process.getSystemVersion() is Electron's,
// available in the renderer with nodeIntegration; guarded so a missing API just
// falls back to OFF.)
const macOS26Plus =
    require("os").platform() === "darwin" &&
    typeof process.getSystemVersion === "function" &&
    parseInt(process.getSystemVersion(), 10) >= 26;

function getSettings() {
    var settings = storage.getItem("sysmocap-global-settings");
    // load default settings when cannot read from localStroage
    if (!settings || !settings.valued || settings.ver < currentVer)
        settings = {
            ui: {
                themeColor: "indigo",
                isDark: false,
                useGlass: true,
                useLiquidGlass: macOS26Plus,
                language:
                    window.navigator.language.split("-")[0] == "zh"
                        ? "zh"
                        : "en",
                useNewModelUI: true,
            },
            preview: {
                showSketelonOnInput: true,
                mirroringWhenCamera: true,
                mirroringWhenVideoFile: true,
            },
            output: {
                antialias: true,
                showFPS: true,
                usePicInsteadOfColor: false,
                bgColor: "#ffffff",
                bgPicPath: "",
            },
            forward: {
                enableForwarding: false,
                port: "8080",
                useSSL: true,
                supportForWebXR: false,
            },
            mediapipe: {
                modelComplexity: "2",
                smoothLandmarks: true,
                minDetectionConfidence: "0.7",
                minTrackingConfidence: "0.7",
                refineFaceLandmarks: true,
            },
            dev: {
                allowDevTools: false,
                openDevToolsWhenMocap: false,
            },
            performance: {
                useDgpu: false,
                GPUs: 0,
                useDescrertionProcess: require("os").platform() == "darwin",
            },
            valued: true,
            ver: currentVer,
        };
    // Backfill fields added since ver 0.5. Do NOT bump currentVer for these —
    // that would discard all existing user settings (the gate above). New fields
    // just default in when missing from a previously-saved settings object.
    if (settings.ui.useLiquidGlass === undefined) settings.ui.useLiquidGlass = macOS26Plus;
    settings.forward.allowLan ??= true;
    settings.forward.temporaryLink ??= false;
    settings.forward.supportForWebXR = [true, "true"].includes(settings.forward.supportForWebXR);
    return settings;
}

var globalSettings = getSettings();

function getUserModels() {
    var models = storage.getItem("sysmocap-user-models");
    if (!models) models = [];
    return models;
}

var models = getUserModels();

function saveSettings(settings) {
    if (!settings) settings = globalSettings;
    storage.setItem("sysmocap-global-settings", settings);
    if (settings.performance.useDgpu) storage.setItem("useDgpu", true);
    else storage.setItem("useDgpu", false);
    if (settings.performance.useDescrertionProcess) storage.setItem("useDMoc", true);
    else storage.setItem("useDMoc", false);
    storage.setItem("used", true);
    if (settings.ui.isDark) storage.setItem("useDark", true);
    else storage.setItem("useDark", false);
}

function addUserModels(model) {
    if (!model) return;
    models.push(model);
    storage.setItem("sysmocap-user-models", models);
}

// remove from models name is same as the one to be removed
function removeUserModels(name) {
    var index = models.findIndex(function (element) {
        return element.name === name;
    });
    if (index > -1) models.splice(index, 1);
    storage.setItem("sysmocap-user-models", models);
}

// replace the in-memory list (used to re-sync one window after another window edited
// a model; done in-place so the exported `userModels`/`models` reference stays valid)
function setUserModels(list) {
    models.length = 0;
    if (Array.isArray(list)) models.push(...list);
}

module.exports = {
    getSettings: getSettings,
    globalSettings: globalSettings,
    saveSettings: saveSettings,
    getUserModels: getUserModels,
    setUserModels: setUserModels,
    userModels: models,
    addUserModels: addUserModels,
    removeUserModels: removeUserModels,
};
