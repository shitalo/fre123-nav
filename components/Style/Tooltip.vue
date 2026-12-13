<template>
	<div
		ref="rootElement"
		@pointerenter="showDetails"
		@pointerleave="hideDetails"
		@focusin="showDetails"
		@focusout="hideDetails"
	>
		<div class="resource-preview-trigger">
			<slot />
		</div>
		<div
			v-if="detailsVisible"
			class="resource-preview-bubble"
			:class="{ 'is-above': opensAbove, invisible: !bubbleStyle }"
			:style="bubbleStyle"
			aria-hidden="true"
		>
			<span class="resource-preview-sheen" aria-hidden="true"></span>
			<div ref="bubbleContent" class="resource-preview-details">
				<div class="resource-preview-meta" aria-hidden="true">
					<span class="resource-preview-orb"></span>
					<span>资源简介</span>
					<span v-if="clippedTitle" class="resource-preview-meta-label">完整标题</span>
				</div>
				<strong v-if="clippedTitle">{{ clippedTitle }}</strong>
				<p v-if="description">
					{{ description }}
				</p>
			</div>
		</div>
	</div>
</template>

<script setup lang="ts">
const props = defineProps<{
	content: string
	titleElementId: string
}>()

const description = computed(() => props.content.trim())
const rootElement = ref<HTMLElement | null>(null)
const bubbleContent = ref<HTMLElement | null>(null)
const detailsVisible = ref(false)
const clippedTitle = ref('')
const opensAbove = ref(false)
const bubbleStyle = ref<Record<string, string>>()
const hoverDelay = 150
let hoverTimer: number | undefined
let leaveTimer: number | undefined
let positionFrame = 0

const positionBubble = () => {
	if (!rootElement.value || !bubbleContent.value) return

	const card = rootElement.value.getBoundingClientRect()
	const viewport = document.documentElement
	const headerBottom = document.getElementById('fre123-header')?.getBoundingClientRect().bottom ?? 0
	const viewportPadding = 12
	const gap = 12
	const topEdge = Math.max(0, headerBottom) + viewportPadding
	const bottomEdge = viewport.clientHeight - viewportPadding
	if (card.bottom <= topEdge || card.top >= bottomEdge) {
		closeDetails()
		return
	}

	const spaceAbove = card.top - topEdge - gap
	const spaceBelow = bottomEdge - card.bottom - gap
	const bubbleHeight = bubbleContent.value.scrollHeight + 2
	opensAbove.value = bubbleHeight > spaceBelow && spaceAbove > spaceBelow

	const width = bubbleContent.value.offsetWidth + 2
	const anchor = card.left + card.width / 2
	const left = Math.min(Math.max(anchor - width / 2, viewportPadding), viewport.clientWidth - viewportPadding - width)
	bubbleStyle.value = {
		left: `${left}px`,
		top: `${opensAbove.value ? card.top - gap : card.bottom + gap}px`,
		'--bubble-arrow-x': `${Math.min(Math.max(anchor - left, 20), width - 20)}px`,
		'--bubble-content-height': `${Math.max(0, (opensAbove.value ? spaceAbove : spaceBelow) - 2)}px`,
	}
}

const schedulePosition = () => {
	if (positionFrame) return
	positionFrame = window.requestAnimationFrame(() => {
		positionFrame = 0
		positionBubble()
	})
}

const isClipped = (element: HTMLElement | null) =>
	element !== null &&
	(element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight)

const closeDetails = () => {
	window.clearTimeout(leaveTimer)
	window.clearTimeout(hoverTimer)
	window.removeEventListener('scroll', scheduleHover)
	detailsVisible.value = false
	bubbleStyle.value = undefined
	window.removeEventListener('keydown', dismissOnEscape)
	window.removeEventListener('pointerdown', dismissOnTouch, true)
	window.removeEventListener('scroll', schedulePosition)
	window.removeEventListener('resize', schedulePosition)
	window.cancelAnimationFrame(positionFrame)
	positionFrame = 0
}

const dismissOnEscape = (event: KeyboardEvent) => {
	if (event.key === 'Escape') closeDetails()
}

const dismissOnTouch = (event: PointerEvent) => {
	if (event.pointerType === 'touch') closeDetails()
}

const scheduleHover = () => {
	window.clearTimeout(hoverTimer)
	hoverTimer = window.setTimeout(openDetails, hoverDelay)
}

const showDetails = (event: PointerEvent | FocusEvent) => {
	if ('pointerType' in event && event.pointerType !== 'mouse') return
	if (event.type === 'focusin' && !(event.target instanceof Element && event.target.matches(':focus-visible'))) return
	window.clearTimeout(leaveTimer)
	if (detailsVisible.value) return
	window.addEventListener('keydown', dismissOnEscape)
	// 混合输入设备上，从鼠标切换到触摸时也要取消待显示的简介。
	window.addEventListener('pointerdown', dismissOnTouch, { capture: true, passive: true })
	if (event.type === 'pointerenter') {
		// 滚动经过卡片时只重置计时，停稳后再测量和渲染。
		window.addEventListener('scroll', scheduleHover, { passive: true })
		scheduleHover()
		return
	}
	openDetails()
}

const openDetails = () => {
	window.clearTimeout(hoverTimer)
	window.removeEventListener('scroll', scheduleHover)
	const title = document.getElementById(props.titleElementId)
	clippedTitle.value = title && isClipped(title) ? title.textContent?.trim() ?? '' : ''
	if (!description.value && !clippedTitle.value) return closeDetails()

	detailsVisible.value = true
	window.addEventListener('scroll', schedulePosition, { passive: true })
	window.addEventListener('resize', schedulePosition)
	nextTick(positionBubble)
}

const hideDetails = (event: PointerEvent | FocusEvent) => {
	if ('pointerType' in event && event.pointerType !== 'mouse') return
	const root = rootElement.value
	if (event.type === 'pointerleave' && detailsVisible.value) {
		if (root?.querySelector(':focus-visible')) return
		// 斜向移入更宽的悬浮窗时，允许指针短暂离开卡片边缘。
		leaveTimer = window.setTimeout(closeDetails, 100)
		return
	}
	if (event.type === 'focusout') {
		if (root?.matches(':hover')) return
		if (event.relatedTarget instanceof Node && root?.contains(event.relatedTarget)) return
	}
	closeDetails()
}

onBeforeUnmount(closeDetails)
</script>

<style scoped>
.resource-preview-trigger {
	position: relative;
	display: flex;
}

.resource-preview-bubble {
	--bubble-background: #f2f7fd;
	--bubble-border: #c5d6e9;
	--bubble-arrow-background: #f4f8fd;
	position: fixed;
	top: 0;
	left: 0;
	z-index: 90;
	width: min(320px, calc(100vw - 32px));
	border: 1px solid var(--bubble-border);
	border-radius: 22px;
	background:
		radial-gradient(circle at 7% 0%, rgb(255 255 255 / 72%), transparent 32%),
		radial-gradient(circle at 100% 100%, rgb(92 153 230 / 14%), transparent 42%),
		linear-gradient(135deg, rgb(255 255 255 / 58%), transparent 58%),
		var(--bubble-background);
	color: var(--site-ink);
	box-shadow:
		inset 0 1px 0 rgb(255 255 255 / 92%),
		inset 0 -1px 0 rgb(114 156 198 / 10%),
		0 3px 8px rgb(30 51 77 / 8%),
		0 18px 48px rgb(30 51 77 / 18%);
	isolation: isolate;
	transform-origin: var(--bubble-arrow-x) top;
}

.resource-preview-bubble.invisible {
	visibility: hidden;
}

.resource-preview-sheen {
	position: absolute;
	inset: 0;
	border-radius: inherit;
	background:
		linear-gradient(118deg, rgb(255 255 255 / 50%) 0%, transparent 27%, transparent 68%, rgb(255 255 255 / 17%) 100%),
		linear-gradient(180deg, transparent 0 72%, rgb(104 165 232 / 9%) 100%);
	pointer-events: none;
}

/* 跨过卡片和浮窗之间的间隙时，保持鼠标悬停。 */
.resource-preview-bubble::before {
	position: absolute;
	bottom: 100%;
	inset-inline: 0;
	height: 14px;
	content: '';
}

.resource-preview-bubble::after {
	position: absolute;
	top: -7px;
	left: var(--bubble-arrow-x);
	width: 12px;
	height: 12px;
	border-top: 1px solid var(--bubble-border);
	border-left: 1px solid var(--bubble-border);
	border-top-left-radius: 3px;
	background: var(--bubble-arrow-background);
	transform: translateX(-50%) rotate(45deg);
	content: '';
}

.resource-preview-bubble.is-above {
	translate: 0 -100%;
	transform-origin: var(--bubble-arrow-x) bottom;
}

.resource-preview-bubble.is-above::before {
	top: 100%;
	bottom: auto;
}

.resource-preview-bubble.is-above::after {
	top: auto;
	bottom: -7px;
	background: var(--bubble-arrow-background);
	transform: translateX(-50%) rotate(225deg);
}

.resource-preview-details {
	position: relative;
	z-index: 1;
	border-radius: inherit;
	-webkit-user-select: text;
	user-select: text;
	cursor: text;
	max-height: var(--bubble-content-height, none);
	padding: 13px 15px 14px;
	overflow: auto;
	overscroll-behavior: contain;
	font-size: 13px;
	line-height: 1.6;
	overflow-wrap: anywhere;
	scrollbar-width: thin;
	scrollbar-color: rgb(91 131 173 / 35%) transparent;
}

.resource-preview-details::-webkit-scrollbar {
	width: 5px;
}

.resource-preview-details::-webkit-scrollbar-track {
	background: transparent;
}

.resource-preview-details::-webkit-scrollbar-thumb {
	border-radius: 999px;
	background: rgb(91 131 173 / 35%);
}

.resource-preview-meta {
	display: flex;
	align-items: center;
	gap: 7px;
	margin-bottom: 9px;
	color: var(--site-accent);
	font-size: 10px;
	font-weight: 700;
	letter-spacing: 0.08em;
	line-height: 1;
	text-transform: uppercase;
}

.resource-preview-meta::after {
	flex: 1;
	height: 1px;
	margin-left: 2px;
	background: linear-gradient(90deg, rgb(62 116 180 / 22%), transparent);
	content: '';
}

.resource-preview-orb {
	width: 7px;
	height: 7px;
	border: 1px solid rgb(255 255 255 / 90%);
	border-radius: 50%;
	background: linear-gradient(145deg, #72b8ff, #2d6ec2);
	box-shadow: 0 0 0 3px rgb(80 146 221 / 13%), 0 0 12px rgb(80 146 221 / 35%);
	flex: 0 0 7px;
}

.resource-preview-meta-label {
	color: var(--site-muted);
	font-size: 9px;
	font-weight: 600;
	letter-spacing: 0.06em;
	white-space: nowrap;
}

.resource-preview-details strong {
	display: block;
	margin-bottom: 6px;
	color: var(--site-ink);
	font-size: 14px;
	font-weight: 700;
	letter-spacing: -0.01em;
	line-height: 1.35;
}

.resource-preview-details p {
	margin: 0;
	color: var(--site-ink);
	text-align: left;
	text-wrap: pretty;
}

@media (prefers-reduced-motion: no-preference) {
	.resource-preview-bubble:not(.invisible) {
		animation: resource-preview-in var(--site-transition, 160ms ease-out);
	}
}

@media (prefers-reduced-transparency: no-preference) and (prefers-contrast: no-preference) {
	@supports (backdrop-filter: blur(1px)) or (-webkit-backdrop-filter: blur(1px)) {
		.resource-preview-bubble {
			--bubble-background: color-mix(in srgb, var(--site-glass), var(--site-surface) 58%);
			--bubble-border: color-mix(in srgb, var(--site-glass-edge), var(--site-accent) 17%);
			--bubble-arrow-background: color-mix(in srgb, var(--site-glass), var(--site-surface) 34%);
			-webkit-backdrop-filter: var(--site-glass-filter);
			backdrop-filter: var(--site-glass-filter);
		}
	}
}

@media (prefers-reduced-transparency: reduce) {
	.resource-preview-bubble {
		--bubble-background: #f2f7fd;
		--bubble-border: #c5d6e9;
		--bubble-arrow-background: #f4f8fd;
		background: var(--bubble-background);
		-webkit-backdrop-filter: none;
		backdrop-filter: none;
	}
}

@media (prefers-contrast: more) {
	.resource-preview-bubble {
		--bubble-background: var(--site-surface);
		--bubble-border: var(--site-glass-edge);
		--bubble-arrow-background: var(--site-surface);
		background: var(--bubble-background);
	}
}

@keyframes resource-preview-in {
	from {
		opacity: 0;
		scale: 0.965;
	}
}
</style>
