(function () {
    const query = new URLSearchParams(location.search);
    const width = parseInt(query.get('w'), 10) || 1024;
    const height = parseInt(query.get('h'), 10) || 1024;

    const canvas = document.getElementById('c');
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext('2d', { alpha: true });
    let labels = {};

    function draw() {
        context.clearRect(0, 0, width, height);

        for (const id in labels) {
            const label = labels[id];

            context.save();
            context.translate(label.x, label.y);

            if (label.rot) {
                context.rotate(label.rot * Math.PI / 180);
            }

            context.font = `${label.bold ? 'bold ' : ''}${label.size}px ${label.font}`;
            context.textAlign = label.align || 'center';
            context.textBaseline = 'middle';

            if (label.outline && label.outlineWidth > 0) {
                const outline = label.outlineColor;
                context.lineWidth = label.outlineWidth;
                context.lineJoin = 'round';
                context.miterLimit = 2;
                context.strokeStyle = `rgba(${outline[0]},${outline[1]},${outline[2]},${label.outlineAlpha / 255})`;
                context.strokeText(label.text, 0, 0);
            }

            const color = label.color;
            context.fillStyle = `rgba(${color[0]},${color[1]},${color[2]},${label.alpha / 255})`;
            context.fillText(label.text, 0, 0);
            context.restore();
        }
    }

    window.addEventListener('message', function (event) {
        const data = event.data;
        if (!data || !data.action) return;

        if (data.action === 'replaceAll') {
            labels = {};
            const incoming = Array.isArray(data.labels) ? data.labels : [];

            for (const label of incoming) {
                labels[label.id] = label;
            }

            draw();
        } else if (data.action === 'clear') {
            labels = {};
            draw();
        }
    });

    draw();
})();
