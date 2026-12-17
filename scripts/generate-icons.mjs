import { readFile, writeFile } from 'node:fs/promises'
import pngToIco from 'png-to-ico'
import sharp from 'sharp'

const publicDir = new URL('../public/', import.meta.url)
const svg = await readFile(new URL('favicon.svg', publicDir))
const save = (name, data) => writeFile(new URL(name, publicDir), data)

// 标签页保留透明背景。主屏幕图标使用白底，避免系统将透明区域显示为黑色。
const render = (size, inset = 0) => {
	const padding = Math.round(size * inset)
	const inner = size - 2 * padding
	const image = sharp(svg, { density: 288 }).resize(inner, inner, {
		fit: 'contain',
		background: padding ? 'white' : 'transparent',
		kernel: 'linear',
	})
	if (padding) {
		image.flatten({ background: 'white' }).extend({
			top: padding,
			bottom: padding,
			left: padding,
			right: padding,
			background: 'white',
		})
	}
	return image.png().toBuffer()
}

const [small, medium, large] = await Promise.all([16, 32, 48].map((size) => render(size)))
await save('favicon-16x16.png', small)
await save('favicon-32x32.png', medium)
await save('favicon-96x96.png', await render(96))
await save('favicon.ico', await pngToIco([small, medium, large]))

const apple = await render(180, 0.1)
await save('apple-touch-icon.png', apple)
await save('apple-touch-icon-precomposed.png', apple)

// 为当前太阳图案的光芒预留圆形裁切空间。
for (const size of [192, 512]) {
	await save(`web-app-manifest-${size}x${size}.png`, await render(size, 0.15))
}
