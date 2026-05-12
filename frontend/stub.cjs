const fs = require('fs');
const emptyFiles = [
'src/stores/notificationStore.js',
'src/stores/authStore.js',
'src/index.css',
'src/components/ui/Skeleton.jsx',
'src/components/ui/Input.jsx',
'src/components/ui/Select.jsx',
'src/components/ui/EmptyState.jsx',
'src/components/ui/Modal.jsx',
'src/components/ui/Button.jsx',
'src/components/ui/Badge.jsx',
'src/components/ui/Card.jsx',
'src/components/ui/ConfirmDialog.jsx',
'src/api/meetings.js',
'src/api/updates.js',
'src/api/axios.js',
'src/api/auth.js',
'src/api/admin.js',
'src/api/notifications.js',
'src/api/messages.js'
];

emptyFiles.forEach(file => {
    if (file.endsWith('.js')) {
        if (file.includes('store')) {
            fs.writeFileSync(file, 'import { create } from "zustand"; const useStore = create(() => ({})); export default useStore;');
        } else if (file.includes('api')) {
            fs.writeFileSync(file, 'export const dummy = () => {}; export const login = () => {}; export const logout = () => {}; export default {};');
        } else {
            fs.writeFileSync(file, 'export default {};');
        }
    } else if (file.endsWith('.jsx')) {
        const name = file.split('/').pop().replace('.jsx', '');
        fs.writeFileSync(file, `import React from "react";\nexport default function ${name}({children, ...props}) { return <div {...props}>{children}</div>; }`);
    } else if (file.endsWith('.css')) {
        fs.writeFileSync(file, '/* css */');
    }
});
console.log('Stubbed');
