// Run inside a package after tsc. One type file for all icons instead of one each: fewer files to install and to open in an editor.
import fs from 'node:fs';
const dir = 'dist/generated', icons = fs.readdirSync(`${dir}/icons`).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3)).sort();
for (const n of icons) fs.rmSync(`${dir}/icons/${n}.d.ts`);
fs.writeFileSync('dist/icon.d.ts', "import type { createIcon } from './create-icon.js';\nexport type IconComponent = ReturnType<typeof createIcon>;\ndeclare const icon: IconComponent;\nexport default icon;\n");
fs.writeFileSync(`${dir}/index.d.ts`, `import type { IconComponent } from '../icon.js';\n${icons.map((n) => `export declare const ${n}: IconComponent;`).join('\n')}\n`);
