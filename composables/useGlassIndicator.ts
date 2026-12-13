import type { Ref } from 'vue'

// The selected button owns the indicator. Only animate the distance from the old selection.
export function useGlassIndicator(container: Ref<HTMLElement | null>, selected: () => string | number | undefined) {
	const indicator = () => container.value?.querySelector<HTMLElement>('.site-glass-indicator')
	watch(selected, async () => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
		const from = indicator()?.getBoundingClientRect()
		if (!from?.width) return

		await nextTick()
		const element = indicator()
		if (!element) return
		const to = element.getBoundingClientRect()
		if (!to.width || !to.height) return

		const x = from.left - to.left + (from.width - to.width) / 2
		const y = from.top - to.top + (from.height - to.height) / 2
		element.animate([
			{ transform: `translate(${x}px, ${y}px) scale(${from.width / to.width}, ${from.height / to.height})` },
			{ transform: 'none' },
		], { duration: 260, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' })
	})
}
