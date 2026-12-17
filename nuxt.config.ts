import path from 'path'
import { seoConfig } from './config/website'

const baseURL = (process.env.NUXT_APP_BASE_URL || '/').replace(/\/?$/, '/')
const favicon = /^(?:https?:)?\/\/|^data:/.test(seoConfig.icon)
	? seoConfig.icon
	: baseURL + seoConfig.icon.replace(/^\/+/, '')

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
	modules: [
		'@nuxtjs/tailwindcss',
		'@vueuse/nuxt',
	],
	alias: {
		'@': path.resolve(__dirname, 'src'),
	},
	app: {
		baseURL,
		head: {
			link: [
				{ rel: 'icon', type: 'image/png', sizes: '96x96', href: favicon },
				{ rel: 'apple-touch-icon', sizes: '180x180', href: `${baseURL}apple-touch-icon.png` },
				{ rel: 'manifest', href: `${baseURL}site.webmanifest` },
			],
			meta: [
				{
					name: 'keywords',
					content:
						'FRE123, 免费资源, 优质资源, 资源聚合, 在线资源, 影视资源, 动漫番剧, 软件工具, 网盘资源',
				},
				{
					name: 'description',
					content:
						'FRE123 专注于为您提供各种免费优质资源，包括影视资源、动漫番剧、软件工具等。无论您在寻找哪种资源，我们都将尽力为您提供，为您的学习或工作助力',
				},
			],
		},
	},
	nitro: {
		compatibilityDate: '2026-08-02',
	},

	vite: {
		resolve: {
			alias: {
				// Nuxt 3.21 + Vite 7 在 dev 预转换阶段偶发漏掉内置 alias，这里显式兜底。
				'#app-manifest': path.resolve(__dirname, 'node_modules', 'mocked-exports', 'lib', 'empty.mjs'),
			},
		},
		// 预处理，全局可用
		css: {
			preprocessorOptions: {
				scss: {
					additionalData: `@use "assets/_variables.scss" as *;`,
				},
			},
		},
		esbuild: {
			drop: process.env.NODE_ENV === 'development' ? [] : ['console', 'debugger'],
		},
	},
	experimental: {
		appManifest: false,
		checkOutdatedBuildInterval: false,
		writeEarlyHints: false,
		inlineSSRStyles: false,
	},
	css: [
		'~/assets/global.scss',
		'~/assets/tailwind.css',
	],

	devtools: { enabled: process.env.NODE_ENV === 'development' },
	$env: {
		// 避免调试浮层影响 iOS Safari 底部地址栏的显示。
		lan: { devtools: { enabled: false } },
	},
})
