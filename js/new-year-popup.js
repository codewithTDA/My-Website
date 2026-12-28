const newYearDialog = document.getElementById('new-year-dialog');

if (newYearDialog) {
    const now = new Date();
    const newYear = now.getMonth() === 11 ? now.getFullYear() + 1 : now.getFullYear();
    const activeFrom = new Date(newYear - 1, 11, 28);
    const activeUntil = new Date(newYear, 0, 8);

    if (now >= activeFrom && now < activeUntil) {
        document.getElementById('new-year-year').textContent = String(newYear);
        newYearDialog.showModal();

        const closeTimer = window.setTimeout(() => {
            if (newYearDialog.open) newYearDialog.close('timeout');
        }, 5000);

        function closeNewYearDialog() {
            if (newYearDialog.open) newYearDialog.close('dismissed');
        }

        document.getElementById('new-year-close').addEventListener('click', closeNewYearDialog);
        document.getElementById('new-year-continue').addEventListener('click', closeNewYearDialog);
        newYearDialog.addEventListener('click', (event) => {
            if (event.target === newYearDialog) closeNewYearDialog();
        });
        newYearDialog.addEventListener('close', () => window.clearTimeout(closeTimer), { once: true });
    }
}
