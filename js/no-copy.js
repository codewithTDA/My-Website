document.documentElement.classList.add('copy-protected');

const copyProtectionStyles = document.createElement('style');
copyProtectionStyles.textContent = `
    .copy-protected, .copy-protected * {
        -webkit-user-select: none !important;
        user-select: none !important;
        -webkit-touch-callout: none;
    }
    .copy-protected input,
    .copy-protected textarea,
    .copy-protected [contenteditable="true"],
    .copy-protected [contenteditable=""],
    .copy-protected [role="textbox"] {
        -webkit-user-select: text !important;
        user-select: text !important;
        -webkit-touch-callout: default;
    }
`;
document.head.appendChild(copyProtectionStyles);

function isEditableTarget(target) {
    const element = target instanceof Element ? target : target && target.parentElement;
    return Boolean(element && element.closest(
        'input, textarea, [contenteditable="true"], [contenteditable=""], [role="textbox"]'
    ));
}

document.addEventListener('copy', (event) => {
    if (!isEditableTarget(event.target)) event.preventDefault();
});

document.addEventListener('contextmenu', (event) => {
    if (!isEditableTarget(event.target)) event.preventDefault();
});

document.addEventListener('selectstart', (event) => {
    if (!isEditableTarget(event.target)) event.preventDefault();
});

document.addEventListener('dragstart', (event) => {
    if (!isEditableTarget(event.target)) event.preventDefault();
});
