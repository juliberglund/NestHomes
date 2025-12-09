const fs = require('fs');
const path = require('path');

const target = path.join(
  __dirname,
  '..',
  'node_modules',
  'react-native',
  'src',
  'private',
  'specs',
  'components',
  'DebuggingOverlayNativeComponent.js'
);

const stub = `import * as React from 'react';
import { View } from 'react-native';

// Debug overlay disabled to avoid Metro codegen parse issues.
// Render nothing to bypass native dependency.
export default function DebuggingOverlay() {
  return React.createElement(View, { style: { display: 'none' } });
}
`;

try {
  fs.writeFileSync(target, stub, 'utf8');
  console.log('Patched DebuggingOverlayNativeComponent.js with stub.');
} catch (err) {
  console.warn('Failed to patch DebuggingOverlayNativeComponent.js', err);
}
