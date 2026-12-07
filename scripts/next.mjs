import { createRequire } from "node:module";
import { spawn } from "node:child_process";
import path from "node:path";

const require = createRequire(import.meta.url);
const env = { ...process.env };
// Some Windows application-control policies reject downloaded native addons.
// Use the official WASM compiler only when the native compiler cannot load.
if (process.platform === "win32") {
  try {
    require(`@next/swc-win32-${process.arch}-msvc`);
  } catch {
    env.NEXT_TEST_WASM_DIR = path.dirname(
      require.resolve("@next/swc-wasm-nodejs"),
    );
  }
}
const child = spawn(
  process.execPath,
  [require.resolve("next/dist/bin/next"), ...process.argv.slice(2)],
  { stdio: "inherit", env, windowsHide: true },
);
child.on("exit", (code) => process.exit(code ?? 1));
child.on("error", (error) => {
  console.error(error.message);
  process.exit(1);
});
