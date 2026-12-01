import { sign } from "@electron/osx-sign";
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";

const arch = process.argv[2];
if (!["arm64", "x64"].includes(arch)) throw new Error("Specify arm64 or x64");
const app = resolve("OutApp", "SysMocap-darwin-" + arch, "SysMocap.app");
const identity = process.env.MAC_SIGN_IDENTITY;
if (!identity?.startsWith("Developer ID Application: ")) throw new Error("Set MAC_SIGN_IDENTITY to the Developer ID Application identity");
await sign({
    app, identity, keychain: process.env.MAC_SIGN_KEYCHAIN,
    platform: "darwin", type: "distribution",
    preAutoEntitlements: false, preEmbedProvisioningProfile: false,
    // Electron's defaults sign helpers inside-out with the hardened runtime and
    // helper-specific entitlements. Scope the main process to the devices we use.
    optionsForFile: file => file === app ? { entitlements: [
        "com.apple.security.cs.allow-jit", "com.apple.security.device.camera",
        "com.apple.security.device.audio-input",
    ] } : {},
});
execFileSync("codesign", ["--verify", "--deep", "--strict", "--verbose=2", app], { stdio: "inherit" });
