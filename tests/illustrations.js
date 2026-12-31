// Decode the actual offline images in Chromium and compare rendered pixels.
async () => {
    const canvas = document.createElement('canvas')
    canvas.width = 360
    canvas.height = 340
    const ctx = canvas.getContext('2d', {willReadFrequently:true})
    const issues = []
    const pairs = new Set(), previews = new Set()
    async function render(src, label) {
        const img = new Image()
        img.src = src
        await img.decode()
        ctx.clearRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        const pixels = new Uint32Array(ctx.getImageData(0, 0, canvas.width, canvas.height).data.buffer)
        let visible = 0, clipped = false
        pixels.forEach((pixel, i) => {
            if (!pixel) return
            visible++
            const x = i % canvas.width
            if (!x || x === canvas.width-1 || i < canvas.width || i >= pixels.length-canvas.width) clipped = true
        })
        if (visible < 2000 || clipped) issues.push(label + (clipped ? ' clipped' : ' empty'))
        return pixels
    }
    for (const [i, [name,,type]] of library.entries()) {
        const frames = [false,true].map(end => pose(type,end,i))
        if (name.includes('Turkish Get Up') && frames.some(svg => (svg.match(/class="kettlebell"/g) || []).length !== 1)) {
            issues.push(name + ' must have one kettlebell in each phase')
        }
        const preview = previewSource(i)
        const phase = Number(previewPhase(type))
        if (decodeURIComponent(preview.split(',')[1]) !== frames[phase]) issues.push(name + ' wrong preview')
        previews.add(preview)
        const pair = frames.join('')
        if (pairs.has(pair)) continue
        pairs.add(pair)
        const first = await render(preview, name + ' preview')
        const second = await render('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(frames[1-phase]), name + ' other')
        if (first.every((pixel,i) => pixel === second[i])) issues.push(name + ' identical')
    }
    return {issues, pairs:pairs.size, previews:previews.size}
}
