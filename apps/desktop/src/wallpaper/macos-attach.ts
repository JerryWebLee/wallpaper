import type { BrowserWindow } from "electron";

/** Node16 下从 CJS 引用 ESM 包时需带 resolution-mode */
type Koffi = typeof import("koffi", { with: { "resolution-mode": "import" } });

/** 桌面层窗口级别（位于桌面图标之下） */
const K_CG_DESKTOP_WINDOW_LEVEL = -2147483624;

function getKoffi(): Koffi {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return require("koffi") as Koffi;
}

function getNativeView(win: BrowserWindow): unknown {
  const koffi = getKoffi();
  const handle = win.getNativeWindowHandle();
  if (handle.length >= 8) {
    return koffi.decode(handle, "void*");
  }
  const padded = Buffer.alloc(8);
  handle.copy(padded);
  return koffi.decode(padded, "void*");
}

/**
 * macOS：将窗口置于桌面层，并跨 Space 显示。
 */
export function attachMacOSWallpaper(win: BrowserWindow): void {
  if (process.platform !== "darwin") return;

  const koffi = getKoffi();
  const libobjc = koffi.load("libobjc.A.dylib");

  const sel_registerName = libobjc.func("sel_registerName", "void*", ["str"]);
  const objc_msgSend_void_ptr = libobjc.func("objc_msgSend", "void*", ["void*", "void*"]);
  const objc_msgSend_int64 = libobjc.func("objc_msgSend", "int64", ["void*", "void*", "int64"]);

  const view = getNativeView(win);
  const selWindow = sel_registerName("window");
  const selSetLevel = sel_registerName("setLevel:");
  const nsWindow = objc_msgSend_void_ptr(view, selWindow);

  if (nsWindow) {
    objc_msgSend_int64(nsWindow, selSetLevel, K_CG_DESKTOP_WINDOW_LEVEL);
  }

  win.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true });
  win.setAlwaysOnTop(false, "normal", 0);
}

export function detachMacOSWallpaper(win: BrowserWindow): void {
  if (process.platform !== "darwin") return;
  win.setVisibleOnAllWorkspaces(false);
}
