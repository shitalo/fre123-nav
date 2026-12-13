<template>
	<div
		v-if="pendantConfig.is_show"
		id="navbar-pendant"
		class="z-50 fixed right-[var(--site-gutter)] bottom-4"
	>
		<ul>
			<li
				v-for="(item, i) in pendantConfig.list"
				class="navbar-icon-style"
				:style="{
					color: `${item.icon_color}`,
				}"
				:class="`hover:text-${item.icon_hover_class}`"
			>
				<component :is="item?.url ? 'a' : 'div'" :href="item?.url" target="_blank">
					<IconsFontAwesome
						:icon="item?.icon_class"
						:size="item.icon_size"
						@mouseenter="switchHoverIdx(i)"
						@mouseleave="switchHoverIdx(-1)"
					></IconsFontAwesome>
					<div
						v-if="item?.img"
						:class="`${hoverIdx === i ? 'block' : 'hidden'}`"
						class="absolute top-0 right-[50px] p-[10px] bg-white"
					>
						<img :src="getGithubAssetUrl(item?.img)" class="h-[110px] max-w-fit" alt="" />
						<p class="text-[chocolate] text-[12px] whitespace-nowrap m-0">{{ item?.text }}</p>
					</div>
					<p
						v-else-if="!item?.img && item?.text"
						:class="`${hoverIdx === i ? 'block' : 'hidden'}`"
						class="hover-p w-auto"
					>
						{{ item.text }}
					</p>
				</component>
			</li>
			<transition name="to-top">
				<li
					v-show="showToTopIcon"
					id="toTopIcon"
				>
					<button
						type="button"
						class="to-top-button"
						aria-label="返回顶部"
						title="返回顶部"
						@click="scrollToTop()"
					>
						<svg class="to-top-ring" viewBox="0 0 44 44" fill="none" aria-hidden="true">
							<circle cx="22" cy="22" r="19" opacity="0.13" />
							<circle cx="22" cy="22" r="19" pathLength="100" stroke-dasharray="100"
								:stroke-dashoffset="100 - scrollProgress" stroke-linecap="round" />
						</svg>
						<IconsFontAwesome :size="17" icon="fas fa-arrow-up" aria-hidden="true" />
					</button>
				</li>
			</transition>
		</ul>
	</div>
</template>

<script setup lang="ts">
import { pendantConfig } from '~/config/website'
const { getGithubAssetUrl } = useGithubAsset()

const showToTopIcon = ref(false)
const scrollProgress = ref(0)

const hoverIdx = ref(-1)
const switchHoverIdx = (val: number) => {
	hoverIdx.value = val
}

const scrollToTop = () => {
	window.scrollTo({
		top: 0,
		behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
	})
}

let scrollRange = 0
let progressFrame = 0
let observer: ResizeObserver | undefined

const updateProgress = () => {
	progressFrame = 0
	const y = window.scrollY
	showToTopIcon.value = scrollRange > 0 && y > 180
	if (showToTopIcon.value) scrollProgress.value = Math.min(100, y / scrollRange * 100)
}

const scheduleProgress = () => {
	if (!progressFrame) progressFrame = window.requestAnimationFrame(updateProgress)
}

const measureRange = () => {
	const { scrollHeight, clientHeight } = document.documentElement
	scrollRange = scrollHeight - clientHeight
	scheduleProgress()
}

onMounted(() => {
	if (!pendantConfig.is_show) return
	observer = new ResizeObserver(measureRange)
	observer.observe(document.body)
	window.addEventListener('scroll', scheduleProgress, { passive: true })
	window.addEventListener('resize', measureRange)
})

onUnmounted(() => {
	observer?.disconnect()
	window.cancelAnimationFrame(progressFrame)
	window.removeEventListener('scroll', scheduleProgress)
	window.removeEventListener('resize', measureRange)
})
</script>

<style scoped lang="scss">
.navbar-icon-style {
	@apply w-[35px] h-[35px] mb-[5px] leading-[35px] rounded-[4px] bg-[#f8f9fa] text-center shadow-[0_2px_5px_rgba(0,0,0,0.3)] relative;
}

#navbar-pendant {
	bottom: calc(16px + env(safe-area-inset-bottom, 0px));
	background: transparent;
	border: 0;
	box-shadow: none;
}

#navbar-pendant > ul {
	margin: 0;
	padding: 0;
	border: 0;
	background: transparent;
	list-style: none;
}

.to-top-enter-from,
.to-top-leave-to {
	opacity: 0;
	pointer-events: none;
}

#toTopIcon {
	display: flex;
	align-items: center;
	justify-content: center;
	width: var(--site-floating-control-size);
	height: var(--site-floating-control-size);
	margin-bottom: 5px;
	padding: 0;
	border: 0;
	background: transparent;
}

.to-top-button {
	position: relative;
	appearance: none;
	display: flex;
	align-items: center;
	justify-content: center;
	box-sizing: border-box;
	width: var(--site-floating-control-size);
	height: var(--site-floating-control-size);
	padding: 0;
	border: 1px solid var(--site-glass-edge);
	border-radius: 50%;
	background: var(--site-glass-highlight), var(--site-glass);
	color: var(--site-ink);
	line-height: 1;
	box-shadow: var(--site-glass-shadow);
	-webkit-backdrop-filter: var(--site-glass-filter);
	backdrop-filter: var(--site-glass-filter);
	cursor: pointer;
}

.to-top-ring {
	position: absolute;
	inset: -1px;
	width: var(--site-floating-control-size);
	height: var(--site-floating-control-size);
	stroke: var(--site-accent);
	stroke-width: 2;
	transform: rotate(-90deg);
	pointer-events: none;
}

@media (hover: hover) and (pointer: fine) {
	.to-top-button:hover {
		background-color: var(--site-surface);
		color: var(--site-accent);
		box-shadow: var(--site-glass-shadow), 0 6px 18px rgb(41 84 140 / 16%);
	}
}

.to-top-button:focus-visible {
	outline: 2px solid var(--site-focus);
	outline-offset: 2px;
}

@media (prefers-reduced-motion: no-preference) {
	.to-top-enter-from,
	.to-top-leave-to {
		transform: translateY(6px) scale(0.9);
	}

	.to-top-enter-active,
	.to-top-leave-active {
		transition: opacity var(--site-transition), transform var(--site-transition);
	}

	.to-top-button {
		transition: transform var(--site-transition), background-color var(--site-transition),
			box-shadow var(--site-transition), color var(--site-transition);
	}

	@media (hover: hover) and (pointer: fine) {
		.to-top-button:hover {
			transform: translateY(-2px);
		}
	}

	.to-top-button:active {
		transform: scale(0.94);
	}
}

.hover-p {
	@apply h-[35px] w-[35px] min-w-[210px] bg-[#f8f9fa] text-center text-black leading-[35px] rounded-[4px] mb-[5px]	shadow-[0_2px_5px_rgba(0,0,0,0.3)] absolute bottom-[-4px] right-[50px] py-0 px-[12px] text-[12px];
}
</style>
