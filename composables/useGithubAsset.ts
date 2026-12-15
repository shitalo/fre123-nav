import { resolveRemoteImage } from '../utils/github-asset'

const failureModules = import.meta.glob<readonly string[]>(
	'../config/github-asset-local-failures.generated.ts',
	{ eager: true, import: 'GITHUB_ASSET_LOCAL_FAILURE_URL_LIST' },
)
const failedUrls = Object.values(failureModules)[0]
const failedUrlSet = failedUrls ? new Set(failedUrls) : null

export const useGithubAsset = () => {
	const { resolveAppAssetPath } = useAppAssetPath()

	const getGithubAssetUrl = (input: string) => {
		const image = resolveRemoteImage(input)
		if (!image) {
			return input
		}

		if (!failedUrlSet || failedUrlSet.has(image.url)) {
			return image.url
		}

		return resolveAppAssetPath(image.localPublicPath)
	}

	return { getGithubAssetUrl }
}
