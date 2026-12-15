const IMAGE_EXTENSION = /\.(apng|avif|gif|ico|jpeg|jpg|png|svg|webp|x-icon|vnd\.microsoft\.icon)$/i

// Keep the download URL and the public path identical at build time and in the browser.
export const resolveRemoteImage = (input: string) => {
	if (!/^https?:\/\//i.test(input)) {
		return null
	}

	let url: URL
	try {
		url = new URL(input)
	} catch {
		return null
	}

	if (url.hostname === 'github.com') {
		const file = url.pathname.match(/^\/([^/]+\/[^/]+)\/(?:blob|raw)\/(.+\/.+)$/)
		if (file) {
			url.hostname = 'raw.githubusercontent.com'
			url.pathname = `/${file[1]}/${file[2]}`
		}
	}

	const extension = url.pathname.match(IMAGE_EXTENSION)?.[1].toLowerCase()
	if (!extension) {
		return null
	}

	let outputExtension = extension
	if (extension === 'jpeg') {
		outputExtension = 'jpg'
	} else if (extension === 'x-icon' || extension === 'vnd.microsoft.icon') {
		outputExtension = 'ico'
	}

	const filePath = url.pathname.replace(/\.[^./]+$/, `.${outputExtension}`)
	return {
		url: url.href,
		localPublicPath: `/github-assets/${url.hostname}${filePath}`,
	}
}
