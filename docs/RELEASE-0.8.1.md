### 🔐 Forwarding and private viewer links

- Motion frames, the avatar file, and model metadata now require a private viewer link. The server checks the request host and browser origin and serves only the library files the viewer needs. Thanks to @CopperKoi for reporting [#80](https://github.com/xianfei/SysMocap/issues/80) and [#81](https://github.com/xianfei/SysMocap/issues/81).
- **Upgrading an OBS browser source?** In forwarding settings, choose **Copy viewer link** and replace the old URL once. The default link works across app restarts. You can also choose a new link for each session or regenerate the current link to revoke it immediately.
- Forwarding is off by default. When you enable it, LAN devices can connect with the private link. Turn off LAN access if you only use the viewer on this computer.

### 🐛 Bug fixes

- Corrected hand landmark scaling and thumb joint mapping for VRM avatars in the desktop and browser viewers. [#73](https://github.com/xianfei/SysMocap/issues/73)
- Avatar JSON edits now stay in sync across windows and survive app restarts. An older editor window can no longer overwrite a newer edit. [#75](https://github.com/xianfei/SysMocap/issues/75)
- Fixed VRM clothing disappearing during motion capture when animated meshes moved into view. [#76](https://github.com/xianfei/SysMocap/issues/76)

### 🍎 Installing on macOS

- The Apple Silicon and Intel apps and disk images are now signed with Developer ID. The release pipeline submits each DMG to Apple for notarization, attaches the ticket, and verifies both the disk image and the app inside. Open the DMG for your Mac and drag SysMocap to Applications. You can keep your usual Gatekeeper settings.

---

### 🔐 转发与私密观看链接

- 观看动作直播、下载角色模型或读取模型信息，都需要私密观看链接。服务会校验请求的主机和浏览器来源，只提供观看页面用到的依赖文件。感谢 @CopperKoi 报告 [#80](https://github.com/xianfei/SysMocap/issues/80) 和 [#81](https://github.com/xianfei/SysMocap/issues/81)。
- **如果你在 OBS 里用过旧地址**，请到转发设置中复制观看链接，替换一次浏览器源的 URL。默认链接在重启后仍可使用。也可以选择每次转发时使用新链接，或重新生成链接，让旧链接立即失效。
- 转发默认关闭。开启转发后，局域网设备默认可以通过私密链接连接。如果只在本机使用，可以关闭局域网访问。

### 🐛 问题修复

- 修正了手部关键点的缩放和 VRM 拇指关节映射，桌面和浏览器观看页均已更新。[#73](https://github.com/xianfei/SysMocap/issues/73)
- 角色 JSON 的修改现在会同步到其他窗口，重启后也会保留。较早打开的编辑窗口不会覆盖后来的修改。[#75](https://github.com/xianfei/SysMocap/issues/75)
- 修复了动作捕捉时，部分 VRM 服装随角色移动进入画面后仍然消失的问题。[#76](https://github.com/xianfei/SysMocap/issues/76)

### 🍎 macOS 安装

- Apple Silicon 和 Intel 版的 App 与 DMG 均使用 Developer ID 签名。发布流程会将两个 DMG 分别提交 Apple 公证、附上公证票据，并验证磁盘映像及其中的 App。下载对应架构的 DMG，打开后将 SysMocap 拖到「应用程序」即可，可保留现有的 Gatekeeper 设置。

[Full changelog / 完整变更记录](https://github.com/xianfei/SysMocap/compare/v0.8.0...v0.8.1)
