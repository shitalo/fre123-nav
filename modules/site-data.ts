import { execFile } from 'node:child_process'
import path from 'node:path'
import { promisify } from 'node:util'
import { addVitePlugin, defineNuxtModule } from 'nuxt/kit'

const run = promisify(execFile)

export default defineNuxtModule({
	setup(_, nuxt) {
		if (!nuxt.options.dev) return

		const cwd = nuxt.options.rootDir
		const inputs = new Set(['config/nav.ts', 'config/website.ts'])
		const controller = new AbortController()
		let timer: ReturnType<typeof setTimeout>
		let revision = 0
		let queue = Promise.resolve()

		const prepare = async (script: string) => {
			const { stdout, stderr } = await run(process.execPath, [`scripts/${script}.mjs`], {
				cwd,
				signal: controller.signal,
				windowsHide: true,
			})
			if (stderr) console.warn(stderr.trim())
			const lines = stdout.trim().split(/\r?\n/)
			console.info(lines.find((line) => line.includes('sync summary')) ?? lines.at(-1))
		}

		addVitePlugin({
			name: 'site-data:sync',
			handleHotUpdate({ file, server }) {
				const relative = path.relative(cwd, file).split(path.sep).join('/')
				if (!inputs.has(relative)) return

				// 合并连续保存，避免多个同步任务同时写入清单或清理图片。
				const current = ++revision
				clearTimeout(timer)
				timer = setTimeout(() => {
					queue = queue.then(async () => {
						if (current !== revision) return
						console.info(`[site-data] ${relative} changed, syncing...`)
						await prepare('prepare-static-data')
						await prepare('prepare-github-assets')
						if (current === revision) server.ws.send({ type: 'full-reload' })
					}).catch((error) => {
						if (!controller.signal.aborted) console.error('[site-data] sync failed:', error)
					})
				}, 200)
				return []
			},
		}, { server: false })

		nuxt.hook('close', () => {
			clearTimeout(timer)
			controller.abort()
		})
	},
})
