// Rebuild the test from the actual editable modules.
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('.',import.meta.url));
await build({
    absWorkingDir:root,entryPoints:['checks/flight.js'],bundle:true,
    platform:'node',format:'cjs',outfile:'dist/check-flight.cjs'
});
await import('./dist/check-flight.cjs');
