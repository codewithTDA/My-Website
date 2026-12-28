(function () {
    const backendOrigin = window.BACKEND_PUBLIC_URL;
    let pdfjsModule;

    function loadPdfjs() {
        if (!pdfjsModule) {
            pdfjsModule = import(`${backendOrigin}/vendor/pdfjs/pdf.mjs`).then((pdfjs) => {
                pdfjs.GlobalWorkerOptions.workerSrc = `${backendOrigin}/vendor/pdfjs/pdf.worker.mjs`;
                return pdfjs;
            });
        }
        return pdfjsModule;
    }

    window.createPdfCanvasViewer = function (url, title, language) {
        const copy = language === 'hi'
            ? {
                loading: 'PDF लोड हो रहा है…',
                failed: 'PDF preview लोड नहीं हो सका।',
                previous: 'पिछला पृष्ठ',
                next: 'अगला पृष्ठ',
                zoomOut: 'छोटा करें',
                zoomIn: 'बड़ा करें',
                page: (current, total) => `पृष्ठ ${current} / ${total}`
            }
            : {
                loading: 'Loading PDF…',
                failed: 'Unable to load the PDF preview.',
                previous: 'Previous page',
                next: 'Next page',
                zoomOut: 'Zoom out',
                zoomIn: 'Zoom in',
                page: (current, total) => `Page ${current} / ${total}`
            };
        const viewer = document.createElement('div');
        viewer.className = 'pdf-canvas-viewer';
        viewer.setAttribute('role', 'region');
        viewer.setAttribute('aria-label', title);
        viewer.tabIndex = 0;

        const toolbar = document.createElement('div');
        toolbar.className = 'pdf-canvas-toolbar';

        function createButton(label, text) {
            const button = document.createElement('button');
            button.type = 'button';
            button.setAttribute('aria-label', label);
            button.textContent = text;
            return button;
        }

        const previousButton = createButton(copy.previous, '‹');
        const pageLabel = document.createElement('span');
        pageLabel.className = 'pdf-canvas-page-label';
        const nextButton = createButton(copy.next, '›');
        const zoomOutButton = createButton(copy.zoomOut, '−');
        const zoomInButton = createButton(copy.zoomIn, '+');
        toolbar.append(previousButton, pageLabel, nextButton, zoomOutButton, zoomInButton);

        const status = document.createElement('p');
        status.className = 'pdf-canvas-status';
        status.setAttribute('role', 'status');
        status.setAttribute('aria-live', 'polite');
        status.textContent = copy.loading;

        const stage = document.createElement('div');
        stage.className = 'pdf-canvas-stage';
        const canvas = document.createElement('canvas');
        canvas.setAttribute('aria-label', title);
        stage.appendChild(canvas);
        viewer.append(toolbar, status, stage);

        let pdfDocument;
        let pageNumber = 1;
        let zoom = 1;
        let renderTask;
        let renderSequence = 0;

        function updateControls() {
            previousButton.disabled = !pdfDocument || pageNumber <= 1;
            nextButton.disabled = !pdfDocument || pageNumber >= pdfDocument.numPages;
            pageLabel.textContent = pdfDocument
                ? copy.page(pageNumber, pdfDocument.numPages)
                : '';
        }

        async function renderPage() {
            if (!pdfDocument) return;
            const sequence = ++renderSequence;
            if (renderTask) {
                renderTask.cancel();
                renderTask = null;
            }

            try {
                const page = await pdfDocument.getPage(pageNumber);
                if (sequence !== renderSequence) return;
                const baseViewport = page.getViewport({ scale: 1 });
                const availableWidth = Math.max(stage.clientWidth - 24, 320);
                const fitScale = Math.min(1, availableWidth / baseViewport.width);
                const viewport = page.getViewport({ scale: fitScale * zoom });
                const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
                canvas.width = Math.ceil(viewport.width * pixelRatio);
                canvas.height = Math.ceil(viewport.height * pixelRatio);
                canvas.style.width = `${viewport.width}px`;
                canvas.style.height = `${viewport.height}px`;
                const context = canvas.getContext('2d');
                context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
                const task = page.render({ canvasContext: context, viewport });
                renderTask = task;
                await task.promise;
                if (sequence !== renderSequence) return;
                renderTask = null;
                status.textContent = copy.page(pageNumber, pdfDocument.numPages);
                updateControls();
            } catch (error) {
                if (error.name === 'RenderingCancelledException' || sequence !== renderSequence) return;
                console.error('PDF canvas rendering error:', error);
                status.textContent = copy.failed;
            }
        }

        previousButton.addEventListener('click', () => {
            if (pageNumber <= 1) return;
            pageNumber -= 1;
            updateControls();
            renderPage();
        });
        nextButton.addEventListener('click', () => {
            if (!pdfDocument || pageNumber >= pdfDocument.numPages) return;
            pageNumber += 1;
            updateControls();
            renderPage();
        });
        zoomOutButton.addEventListener('click', () => {
            zoom = Math.max(0.6, Math.round((zoom - 0.2) * 10) / 10);
            renderPage();
        });
        zoomInButton.addEventListener('click', () => {
            zoom = Math.min(2.5, Math.round((zoom + 0.2) * 10) / 10);
            renderPage();
        });
        viewer.addEventListener('keydown', (event) => {
            if ((event.ctrlKey || event.metaKey) && ['s', 'p'].includes(event.key.toLowerCase())) {
                event.preventDefault();
            }
        });
        updateControls();
        requestAnimationFrame(async () => {
            try {
                const pdfjs = await loadPdfjs();
                const loadingTask = pdfjs.getDocument({ url });
                pdfDocument = await loadingTask.promise;
                updateControls();
                await renderPage();
            } catch (error) {
                console.error('PDF loading error:', error);
                status.textContent = copy.failed;
            }
        });

        return viewer;
    };
}());
